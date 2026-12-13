
import os
import json
import time
from datetime import date

from flask import (
    Flask, send_from_directory, jsonify, request, session,
    Response, stream_with_context
)
from flask_migrate import Migrate
from werkzeug.security import generate_password_hash, check_password_hash

from backend.models import (
    db, User, Subject, CalendarEvent, Task, Notification, Wellbeing
)


app = Flask(__name__, static_folder="../frontend", static_url_path="")

# Configurazione database
database_path = os.path.join(app.instance_path, "learnspace.db")

app.config["SQLALCHEMY_DATABASE_URI"] = (
    "sqlite:///" + database_path.replace("\\", "/")
)
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SECRET_KEY"] = "chiave-segreta-da-sostituire"

# Collegamento database
db.init_app(app)
migrate = Migrate(app, db)


# CREARE UNA NOTIFICA
def crea_notifica(user_id, message, notification_type):
    notifica = Notification(
        user_id=user_id,
        message=message,
        type=notification_type
    )

    db.session.add(notifica)


# VERIFICA AUTENTICAZIONE
@app.before_request
def verifica_login():
    pagine_protette = [
        "index.html",
        "calendario.html",
        "todo.html",
        "materie.html",
        "risorse.html",
        "benessere.html",
        "settings.html"
    ]

    if request.path.lstrip("/") in pagine_protette:
        if "user_id" not in session:
            return jsonify({"errore": "Devi effettuare il login"}), 401

    if request.path.startswith((
        "/api/subjects",
        "/api/calendar",
        "/api/tasks",
        "/api/notifications",
        "/api/wellbeing",
        "/api/account"
    )):
        if "user_id" not in session:
            return jsonify({"errore": "Devi effettuare il login"}), 401


# SCHERMATA INIZIALE
@app.route("/")
def home():
    return send_from_directory("../frontend", "landing.html")


# TEST BACKEND
@app.route("/api/test")
def test_api():
    return jsonify({
        "messaggio": "Comunicazione con il backend riuscita!"
    })


# REGISTRAZIONE UTENTE
@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json() or {}

    username = data.get("username")
    email = data.get("email")
    password = data.get("password")
    user_type = data.get("user_type")

    if not username or not email or not password or not user_type:
        return jsonify({"errore": "Tutti i campi sono obbligatori"}), 400

    if user_type not in ["scuola", "universita"]:
        return jsonify({"errore": "Tipo di account non valido"}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"errore": "Email già registrata"}), 409

    hashed_password = generate_password_hash(password)

    new_user = User(
        username=username,
        email=email,
        password=hashed_password,
        user_type=user_type
    )

    db.session.add(new_user)
    db.session.commit()

    session["user_id"] = new_user.id

    return jsonify({
        "messaggio": "Registrazione completata!",
        "username": new_user.username
    }), 201


# LOGIN UTENTE
@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json() or {}

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"errore": "Inserisci email e password"}), 400

    user = User.query.filter_by(email=email).first()

    if not user or not check_password_hash(user.password, password):
        return jsonify({"errore": "Email o password non corretti"}), 401

    session["user_id"] = user.id

    return jsonify({
        "messaggio": "Login effettuato!",
        "username": user.username
    }), 200


# LOGOUT UTENTE
@app.route("/api/logout", methods=["POST"])
def logout():
    session.clear()

    return jsonify({
        "messaggio": "Logout effettuato!"
    }), 200

# VISUALIZZARE I DATI DEL PROFILO
@app.route("/api/account", methods=["GET"])
def get_account():
    user = db.session.get(User, session["user_id"])

    if not user:
        return jsonify({"errore": "Utente non trovato"}), 404

    return jsonify({
        "username": user.username,
        "email": user.email
    }), 200


# MODIFICARE LA PASSWORD
@app.route("/api/account/password", methods=["PUT"])
def update_password():
    data = request.get_json() or {}

    new_password = data.get("new_password")
    confirm_password = data.get("confirm_password")

    if not new_password or not confirm_password:
        return jsonify({
            "errore": "Compila entrambi i campi"
        }), 400

    if new_password != confirm_password:
        return jsonify({
            "errore": "Le password non coincidono"
        }), 400

    user = db.session.get(User, session["user_id"])

    if not user:
        return jsonify({
            "errore": "Utente non trovato"
        }), 404

    user.password = generate_password_hash(new_password)

    db.session.commit()

    return jsonify({
        "messaggio": "Password aggiornata correttamente!"
    }), 200


# VISUALIZZARE LE MATERIE
@app.route("/api/subjects", methods=["GET"])
def get_subjects():
    subjects = Subject.query.filter_by(
        user_id=session["user_id"]
    ).all()

    return jsonify([
        {
            "id": subject.id,
            "name": subject.name,
            "cfu": subject.cfu
        }
        for subject in subjects
    ]), 200


# AGGIUNGERE UNA MATERIA
@app.route("/api/subjects", methods=["POST"])
def add_subject():
    data = request.get_json() or {}

    name = data.get("name")
    cfu = data.get("cfu")

    if not name or not name.strip():
        return jsonify({"errore": "Inserisci il nome della materia"}), 400

    user = db.session.get(User, session["user_id"])

    if cfu is not None:
        if user.user_type != "universita":
            return jsonify({"errore": "I CFU sono disponibili solo per l'università"}), 400

        if type(cfu) is not int or cfu <= 0:
            return jsonify({"errore": "Inserisci un numero di CFU valido"}), 400

    new_subject = Subject(
        name=name.strip(),
        cfu=cfu,
        user_id=session["user_id"]
    )

    db.session.add(new_subject)
    crea_notifica(
        session["user_id"],
        f"Nuova materia aggiunta: {new_subject.name}",
        "subject_created"
    )
    db.session.commit()

    return jsonify({
        "messaggio": "Materia aggiunta!",
        "id": new_subject.id,
        "name": new_subject.name,
        "cfu": new_subject.cfu
    }), 201


# MODIFICARE UNA MATERIA
@app.route("/api/subjects/<int:subject_id>", methods=["PUT"])
def update_subject(subject_id):
    subject = Subject.query.filter_by(
        id=subject_id,
        user_id=session["user_id"]
    ).first()

    if not subject:
        return jsonify({"errore": "Materia non trovata"}), 404

    data = request.get_json() or {}

    name = data.get("name")
    cfu = data.get("cfu")

    if name is not None:
        if not name.strip():
            return jsonify({"errore": "Il nome non può essere vuoto"}), 400
        subject.name = name.strip()

    user = db.session.get(User, session["user_id"])

    if "cfu" in data:
        if cfu is not None:
            if user.user_type != "universita":
                return jsonify({"errore": "I CFU sono disponibili solo per l'università"}), 400

            if type(cfu) is not int or cfu <= 0:
                return jsonify({"errore": "Inserisci un numero di CFU valido"}), 400

        subject.cfu = cfu

    crea_notifica(
        session["user_id"],
        f"Materia modificata: {subject.name}",
        "subject_updated"
    )
    db.session.commit()

    return jsonify({
        "messaggio": "Materia modificata!",
        "id": subject.id,
        "name": subject.name,
        "cfu": subject.cfu
    }), 200


# ELIMINARE UNA MATERIA
@app.route("/api/subjects/<int:subject_id>", methods=["DELETE"])
def delete_subject(subject_id):
    subject = Subject.query.filter_by(
        id=subject_id,
        user_id=session["user_id"]
    ).first()

    if not subject:
        return jsonify({"errore": "Materia non trovata"}), 404

    crea_notifica(
        session["user_id"],
        f"Materia eliminata: {subject.name}",
        "subject_deleted"
    )

    db.session.delete(subject)
    db.session.commit()

    return jsonify({
        "messaggio": "Materia eliminata!"
    }), 200


# VISUALIZZARE GLI IMPEGNI DEL CALENDARIO
@app.route("/api/calendar", methods=["GET"])
def get_calendar_events():
    events = CalendarEvent.query.filter_by(
        user_id=session["user_id"]
    ).all()

    return jsonify([
        {
            "id": event.id,
            "title": event.title,
            "event_type": event.event_type,
            "event_date": event.event_date.isoformat(),
            "event_time": event.event_time,
            "reminder": event.reminder,
            "subject_id": event.subject_id
        }
        for event in events
    ]), 200


# AGGIUNGERE UN IMPEGNO
@app.route("/api/calendar", methods=["POST"])
def add_calendar_event():
    data = request.get_json() or {}

    event_type = data.get("event_type")
    subject_id = data.get("subject_id")
    event_date = data.get("event_date")
    event_time = data.get("event_time") or None
    reminder = data.get("reminder", False)

    if event_type not in ["esame", "verifica"]:
        return jsonify({"errore": "Tipo di impegno non valido"}), 400

    if not subject_id or not event_date:
        return jsonify({"errore": "Materia e data sono obbligatorie"}), 400

    if type(reminder) is not bool:
        return jsonify({"errore": "Promemoria non valido"}), 400

    subject = Subject.query.filter_by(
        id=subject_id,
        user_id=session["user_id"]
    ).first()

    if not subject:
        return jsonify({"errore": "Materia non trovata"}), 404

    try:
        parsed_date = date.fromisoformat(event_date)
    except (ValueError, TypeError):
        return jsonify({"errore": "Data non valida"}), 400

    new_event = CalendarEvent(
        title=subject.name,
        event_type=event_type,
        event_date=parsed_date,
        event_time=event_time,
        reminder=reminder,
        user_id=session["user_id"],
        subject_id=subject.id
    )

    db.session.add(new_event)
    crea_notifica(
        session["user_id"],
        f"Nuovo impegno aggiunto: {subject.name}",
        "calendar_created"
    )
    db.session.commit()

    return jsonify({
        "messaggio": "Impegno aggiunto!",
        "id": new_event.id
    }), 201


# MODIFICARE UN IMPEGNO
@app.route("/api/calendar/<int:event_id>", methods=["PUT"])
def update_calendar_event(event_id):
    event = CalendarEvent.query.filter_by(
        id=event_id,
        user_id=session["user_id"]
    ).first()

    if not event:
        return jsonify({"errore": "Impegno non trovato"}), 404

    data = request.get_json() or {}

    if "event_type" in data:
        if data["event_type"] not in ["esame", "verifica"]:
            return jsonify({"errore": "Tipo di impegno non valido"}), 400
        event.event_type = data["event_type"]

    if "subject_id" in data:
        subject = Subject.query.filter_by(
            id=data["subject_id"],
            user_id=session["user_id"]
        ).first()

        if not subject:
            return jsonify({"errore": "Materia non trovata"}), 404

        event.subject_id = subject.id
        event.title = subject.name

    if "event_date" in data:
        try:
            event.event_date = date.fromisoformat(data["event_date"])
        except (ValueError, TypeError):
            return jsonify({"errore": "Data non valida"}), 400

    if "event_time" in data:
        event.event_time = data["event_time"] or None

    if "reminder" in data:
        if type(data["reminder"]) is not bool:
            return jsonify({"errore": "Promemoria non valido"}), 400
        event.reminder = data["reminder"]

    crea_notifica(
        session["user_id"],
        f"Impegno modificato: {event.title}",
        "calendar_updated"
    )
    db.session.commit()

    return jsonify({"messaggio": "Impegno modificato!"}), 200


# ELIMINARE UN IMPEGNO
@app.route("/api/calendar/<int:event_id>", methods=["DELETE"])
def delete_calendar_event(event_id):
    event = CalendarEvent.query.filter_by(
        id=event_id,
        user_id=session["user_id"]
    ).first()

    if not event:
        return jsonify({"errore": "Impegno non trovato"}), 404

    crea_notifica(
        session["user_id"],
        f"Impegno eliminato: {event.title}",
        "calendar_deleted"
    )

    db.session.delete(event)
    db.session.commit()

    return jsonify({
        "messaggio": "Impegno eliminato!"
    }), 200


# VISUALIZZARE LE ATTIVITA'
@app.route("/api/tasks", methods=["GET"])
def get_tasks():
    selected_date = request.args.get("date")

    query = Task.query.filter_by(
        user_id=session["user_id"]
    )

    if selected_date:
        try:
            parsed_date = date.fromisoformat(selected_date)
        except (ValueError, TypeError):
            return jsonify({"errore": "Data non valida"}), 400

        query = query.filter_by(due_date=parsed_date)

    tasks = query.order_by(Task.id).all()

    return jsonify([
        {
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "due_date": task.due_date.isoformat() if task.due_date else None,
            "completed": task.completed,
            "subject_id": task.subject_id
        }
        for task in tasks
    ]), 200


# AGGIUNGERE UN'ATTIVITA'
@app.route("/api/tasks", methods=["POST"])
def add_task():
    data = request.get_json() or {}

    title = data.get("title")
    description = data.get("description")
    due_date = data.get("due_date")
    subject_id = data.get("subject_id")

    if not title or not title.strip():
        return jsonify({"errore": "Inserisci il nome dell'attività"}), 400

    if not due_date:
        return jsonify({"errore": "La data è obbligatoria"}), 400

    try:
        parsed_date = date.fromisoformat(due_date)
    except (ValueError, TypeError):
        return jsonify({"errore": "Data non valida"}), 400

    if subject_id is not None:
        subject = Subject.query.filter_by(
            id=subject_id,
            user_id=session["user_id"]
        ).first()

        if not subject:
            return jsonify({"errore": "Materia non trovata"}), 404

    new_task = Task(
        title=title.strip(),
        description=description,
        due_date=parsed_date,
        completed=False,
        user_id=session["user_id"],
        subject_id=subject_id
    )

    db.session.add(new_task)
    crea_notifica(
        session["user_id"],
        f"Nuova attività aggiunta: {new_task.title}",
        "task_created"
    )
    db.session.commit()

    return jsonify({
        "messaggio": "Attività aggiunta!",
        "id": new_task.id
    }), 201


# MODIFICARE UN'ATTIVITA'
@app.route("/api/tasks/<int:task_id>", methods=["PUT"])
def update_task(task_id):
    task = Task.query.filter_by(
        id=task_id,
        user_id=session["user_id"]
    ).first()

    if not task:
        return jsonify({"errore": "Attività non trovata"}), 404

    data = request.get_json() or {}

    if "title" in data:
        if not data["title"] or not data["title"].strip():
            return jsonify({"errore": "Il titolo non può essere vuoto"}), 400

        task.title = data["title"].strip()

    if "description" in data:
        task.description = data["description"]

    if "due_date" in data:
        try:
            task.due_date = date.fromisoformat(data["due_date"])
        except (ValueError, TypeError):
            return jsonify({"errore": "Data non valida"}), 400

    if "completed" in data:
        if type(data["completed"]) is not bool:
            return jsonify({"errore": "Stato dell'attività non valido"}), 400

        was_completed = task.completed
        task.completed = data["completed"]

        if not was_completed and task.completed:
            crea_notifica(
                session["user_id"],
                f"Attività completata: {task.title}",
                "task_completed"
            )

    if "subject_id" in data:
        subject_id = data["subject_id"]

        if subject_id is not None:
            subject = Subject.query.filter_by(
                id=subject_id,
                user_id=session["user_id"]
            ).first()

            if not subject:
                return jsonify({"errore": "Materia non trovata"}), 404

        task.subject_id = subject_id

    db.session.commit()

    return jsonify({"messaggio": "Attività modificata!"}), 200


# ELIMINARE UN'ATTIVITA'
@app.route("/api/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    task = Task.query.filter_by(
        id=task_id,
        user_id=session["user_id"]
    ).first()

    if not task:
        return jsonify({"errore": "Attività non trovata"}), 404

    crea_notifica(
        session["user_id"],
        f"Attività eliminata: {task.title}",
        "task_deleted"
    )

    db.session.delete(task)
    db.session.commit()

    return jsonify({"messaggio": "Attività eliminata!"}), 200


# VISUALIZZARE LE NOTIFICHE
@app.route("/api/notifications", methods=["GET"])
def get_notifications():
    user_id = session["user_id"]

    notifications = Notification.query.filter_by(
        user_id=user_id
    ).order_by(Notification.id.desc()).limit(30).all()

    unread_count = Notification.query.filter_by(
        user_id=user_id,
        is_read=False
    ).count()

    return jsonify({
        "notifications": [
            {
                "id": notification.id,
                "message": notification.message,
                "type": notification.type,
                "created_at": notification.created_at.isoformat(),
                "is_read": notification.is_read
            }
            for notification in notifications
        ],
        "unread_count": unread_count
    }), 200


# SEGNARE UNA NOTIFICA COME LETTA
@app.route("/api/notifications/<int:notification_id>/read", methods=["POST"])
def mark_notification_read(notification_id):
    notification = Notification.query.filter_by(
        id=notification_id,
        user_id=session["user_id"]
    ).first()

    if not notification:
        return jsonify({"errore": "Notifica non trovata"}), 404

    notification.is_read = True
    db.session.commit()

    return jsonify({"messaggio": "Notifica segnata come letta"}), 200


# SEGNARE TUTTE LE NOTIFICHE COME LETTE
@app.route("/api/notifications/read-all", methods=["POST"])
def mark_all_notifications_read():
    Notification.query.filter_by(
        user_id=session["user_id"],
        is_read=False
    ).update({"is_read": True})

    db.session.commit()

    return jsonify({"messaggio": "Tutte le notifiche sono state lette"}), 200


# AGGIORNAMENTI IN TEMPO REALE CON SSE
@app.route("/api/notifications/stream")
def notifications_stream():
    user_id = session["user_id"]

    try:
        last_id = int(
            request.headers.get("Last-Event-ID")
            or request.args.get("after", 0)
        )
    except ValueError:
        last_id = 0

    def genera_eventi():
        nonlocal last_id
        ultimo_keepalive = time.time()

        while True:
            notifications = Notification.query.filter(
                Notification.user_id == user_id,
                Notification.id > last_id
            ).order_by(Notification.id.asc()).all()

            for notification in notifications:
                payload = {
                    "id": notification.id,
                    "message": notification.message,
                    "type": notification.type,
                    "created_at": notification.created_at.isoformat(),
                    "is_read": notification.is_read
                }

                yield (
                    f"id: {notification.id}\n"
                    f"event: notification\n"
                    f"data: {json.dumps(payload)}\n\n"
                )

                last_id = notification.id

            db.session.remove()

            if time.time() - ultimo_keepalive >= 15:
                yield ": keep-alive\n\n"
                ultimo_keepalive = time.time()

            time.sleep(2)

    return Response(
        stream_with_context(genera_eventi()),
        mimetype="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no"
        }
    )

# ==========================================
# BENESSERE GIORNALIERO
# ==========================================

# VISUALIZZARE I DATI DI OGGI
@app.route("/api/wellbeing", methods=["GET"])
def get_wellbeing():
    today = date.today()

    wellbeing = Wellbeing.query.filter_by(
        user_id=session["user_id"],
        record_date=today
    ).first()

    if not wellbeing:
        return jsonify({
            "record_date": today.isoformat(),
            "sleep_hours": None,
            "mood": None,
            "physical_activity": None,
            "water_completed": False,
            "breaks_completed": False,
            "me_time_completed": False
        }), 200

    return jsonify({
        "record_date": wellbeing.record_date.isoformat(),
        "sleep_hours": wellbeing.sleep_hours,
        "mood": wellbeing.mood,
        "physical_activity": wellbeing.physical_activity,
        "water_completed": wellbeing.water_completed,
        "breaks_completed": wellbeing.breaks_completed,
        "me_time_completed": wellbeing.me_time_completed
    }), 200


# SALVARE I DATI DI OGGI
@app.route("/api/wellbeing", methods=["PUT"])
def save_wellbeing():
    data = request.get_json() or {}
    today = date.today()

    wellbeing = Wellbeing.query.filter_by(
        user_id=session["user_id"],
        record_date=today
    ).first()

    if not wellbeing:
        wellbeing = Wellbeing(
            user_id=session["user_id"],
            record_date=today
        )
        db.session.add(wellbeing)

    if "sleep_hours" in data:
        if data["sleep_hours"] is None or data["sleep_hours"] == "":
            wellbeing.sleep_hours = None
        else:
            try:
                sleep_hours = float(data["sleep_hours"])
            except (ValueError, TypeError):
                return jsonify({"errore": "Ore di sonno non valide"}), 400

            if not 0 <= sleep_hours <= 24:
                return jsonify({"errore": "Le ore devono essere tra 0 e 24"}), 400

            wellbeing.sleep_hours = sleep_hours

    if "mood" in data:
        mood = data["mood"]

        if mood is not None and (type(mood) is not int or not 1 <= mood <= 5):
            return jsonify({"errore": "Umore non valido"}), 400

        wellbeing.mood = mood

    if "physical_activity" in data:
        value = data["physical_activity"]

        if value is not None and type(value) is not bool:
            return jsonify({"errore": "Valore attività non valido"}), 400

        wellbeing.physical_activity = value

    boolean_fields = [
        "water_completed",
        "breaks_completed",
        "me_time_completed"
    ]

    for field in boolean_fields:
        if field in data:
            if type(data[field]) is not bool:
                return jsonify({"errore": "Valore abitudine non valido"}), 400

            setattr(wellbeing, field, data[field])

    db.session.commit()

    return jsonify({
        "messaggio": "Dati del benessere salvati!"
    }), 200

if __name__ == "__main__":
    app.run(debug=True)
