from flask import Flask


def create_app():
    """Create the UI prototype app.

    Flask is intentionally only serving pages and static assets in this
    prototype. Demo alerts, reports, users, and counters live in static JSON.
    """
    app = Flask(__name__)
    app.config["SECRET_KEY"] = "prototype-only"

    from app.routes import register_routes

    register_routes(app)
    return app
