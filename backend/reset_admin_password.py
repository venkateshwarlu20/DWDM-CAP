"""Reset a local Metals Intelligence admin password from the backend computer."""

from __future__ import annotations

import getpass
import secrets

from app.accounts import connect, password_digest


def main() -> None:
    with connect() as db:
        admins = db.execute(
            "SELECT id, email FROM users WHERE role='admin' ORDER BY id"
        ).fetchall()

    if not admins:
        print("No admin account exists yet. Create the first account in the website.")
        return

    print("Administrator accounts:")
    for admin in admins:
        print(f"  ID {admin['id']}: {admin['email']}")

    email = input("Enter the admin email to reset: ").strip().lower()
    admin = next((row for row in admins if row["email"].lower() == email), None)
    if admin is None:
        print("That email is not an administrator account.")
        return

    password = getpass.getpass("New app password (at least 10 characters): ")
    if len(password) < 10:
        print("Password must contain at least 10 characters. Nothing was changed.")
        return
    confirmation = getpass.getpass("Type the new password again: ")
    if password != confirmation:
        print("The passwords did not match. Nothing was changed.")
        return

    salt = secrets.token_bytes(16)
    digest = password_digest(password, salt)
    with connect() as db:
        db.execute(
            "UPDATE users SET password_salt=?, password_hash=? WHERE id=? AND role='admin'",
            (salt, digest, admin["id"]),
        )
        db.execute("DELETE FROM sessions WHERE user_id=?", (admin["id"],))

    print(f"Password reset for {admin['email']}. Sign in again at http://localhost:5173.")


if __name__ == "__main__":
    main()
