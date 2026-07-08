from flask import render_template


def register_routes(app):
    @app.get("/")
    def landing():
        return render_template("landing.html", page="landing")

    @app.get("/dashboard")
    def dashboard():
        return render_template("dashboard.html", page="dashboard")
