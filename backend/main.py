from datetime import datetime
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import engine, get_db, Base
from models import User, BehaviorLog, Favorite
from auth import hash_password, verify_password, create_access_token, get_current_user

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Headphone Shop API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ====== Seed default users ======
def seed_users(db: Session):
    if not db.query(User).filter(User.username == "admin").first():
        db.add(User(username="admin", password_hash=hash_password("admin"), is_admin=True))
    if not db.query(User).filter(User.username == "wkx").first():
        db.add(User(username="wkx", password_hash=hash_password("123456"), is_admin=False))
    db.commit()


# ====== Schemas ======
class LoginBody(BaseModel):
    username: str
    password: str


class RegisterBody(BaseModel):
    username: str
    password: str


class LogBody(BaseModel):
    product_id: str
    action: str  # view, compare
    duration: float = 0


class ToggleFavoriteBody(BaseModel):
    product_id: str


# ====== Auth routes ======
@app.post("/api/login")
def login(body: LoginBody, db: Session = Depends(get_db)):
    seed_users(db)
    user = db.query(User).filter(User.username == body.username).first()
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="用户名或密码错误")
    token = create_access_token({"user_id": user.id})
    return {
        "token": token,
        "user": {
            "id": user.id,
            "username": user.username,
            "is_admin": user.is_admin,
        },
    }


@app.post("/api/register")
def register(body: RegisterBody, db: Session = Depends(get_db)):
    seed_users(db)
    if db.query(User).filter(User.username == body.username).first():
        raise HTTPException(status_code=400, detail="用户名已存在")
    if len(body.password) < 4:
        raise HTTPException(status_code=400, detail="密码至少4位")
    user = User(username=body.username, password_hash=hash_password(body.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token({"user_id": user.id})
    return {
        "token": token,
        "user": {
            "id": user.id,
            "username": user.username,
            "is_admin": False,
        },
    }


# ====== Behavior log ======
@app.post("/api/log")
def log_behavior(body: LogBody, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    log = BehaviorLog(user_id=user.id, product_id=body.product_id, action=body.action, duration=body.duration)
    db.add(log)
    db.commit()
    return {"ok": True}


@app.get("/api/history")
def get_history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    logs = (
        db.query(BehaviorLog)
        .filter(BehaviorLog.user_id == user.id)
        .order_by(BehaviorLog.timestamp.desc())
        .limit(50)
        .all()
    )
    return [
        {
            "id": log.id,
            "product_id": log.product_id,
            "action": log.action,
            "duration": log.duration,
            "timestamp": log.timestamp.isoformat(),
        }
        for log in logs
    ]


# ====== Favorites ======
@app.post("/api/favorites/toggle")
def toggle_favorite(body: ToggleFavoriteBody, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    existing = (
        db.query(Favorite)
        .filter(Favorite.user_id == user.id, Favorite.product_id == body.product_id)
        .first()
    )
    if existing:
        db.delete(existing)
        db.commit()
        return {"favorited": False}
    else:
        fav = Favorite(user_id=user.id, product_id=body.product_id)
        db.add(fav)
        db.commit()
        return {"favorited": True}


@app.get("/api/favorites")
def get_favorites(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    favs = db.query(Favorite).filter(Favorite.user_id == user.id).all()
    return [f.product_id for f in favs]


# ====== Recommendations (simple collaborative filtering) ======
@app.get("/api/recommendations")
def get_recommendations(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Get products the user has viewed or favorited
    user_products = set()
    user_logs = db.query(BehaviorLog).filter(BehaviorLog.user_id == user.id).all()
    for log in user_logs:
        user_products.add(log.product_id)

    # Find similar users who viewed the same products
    similar_user_ids = set()
    for pid in user_products:
        other_logs = (
            db.query(BehaviorLog)
            .filter(BehaviorLog.product_id == pid, BehaviorLog.user_id != user.id)
            .all()
        )
        for log in other_logs:
            similar_user_ids.add(log.user_id)

    # Get products those similar users viewed/favorited
    candidate_scores: dict[str, float] = {}
    for suid in similar_user_ids:
        su_logs = (
            db.query(BehaviorLog)
            .filter(BehaviorLog.user_id == suid)
            .all()
        )
        for log in su_logs:
            if log.product_id not in user_products:
                weight = 1.0
                if log.action == "favorite":
                    weight = 2.0
                elif log.action == "compare":
                    weight = 1.5
                candidate_scores[log.product_id] = candidate_scores.get(log.product_id, 0) + weight

    # If not enough data, fall back to popular products
    if len(candidate_scores) < 2:
        popular = (
            db.query(BehaviorLog.product_id, func.count(BehaviorLog.id).label("cnt"))
            .filter(BehaviorLog.product_id.notin_(user_products))
            .group_by(BehaviorLog.product_id)
            .order_by(func.count(BehaviorLog.id).desc())
            .limit(4)
            .all()
        )
        for pid, cnt in popular:
            if pid not in candidate_scores:
                candidate_scores[pid] = cnt * 0.5

    # Sort and return top 4
    sorted_recs = sorted(candidate_scores.items(), key=lambda x: x[1], reverse=True)
    return [{"product_id": pid, "score": round(score, 2)} for pid, score in sorted_recs[:4]]


# ====== Data analysis (for admin dashboard) ======
@app.get("/api/analytics/overview")
def analytics_overview(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user.is_admin:
        raise HTTPException(status_code=403, detail="无权限")

    total_visits = db.query(BehaviorLog).count()
    total_users = db.query(User).count()
    total_favorites = db.query(Favorite).count()

    # Product click counts
    product_clicks = (
        db.query(BehaviorLog.product_id, func.count(BehaviorLog.id))
        .group_by(BehaviorLog.product_id)
        .all()
    )
    heatmap = {pid: cnt for pid, cnt in product_clicks}

    # Dwell time by product
    dwell = (
        db.query(BehaviorLog.product_id, func.avg(BehaviorLog.duration))
        .filter(BehaviorLog.duration > 0)
        .group_by(BehaviorLog.product_id)
        .all()
    )
    dwell_map = {pid: round(avg, 1) for pid, avg in dwell}

    # Hourly distribution
    hourly = (
        db.query(func.strftime("%H", BehaviorLog.timestamp).label("hour"), func.count(BehaviorLog.id))
        .group_by("hour")
        .order_by("hour")
        .all()
    )
    hourly_map = {h: cnt for h, cnt in hourly}

    return {
        "total_visits": total_visits,
        "total_users": total_users,
        "total_favorites": total_favorites,
        "product_clicks": heatmap,
        "dwell_time": dwell_map,
        "hourly_distribution": hourly_map,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
