#!/usr/bin/env python3
"""Change the admin passphrase:   python tools/set_password.py

Only a salted, slow hash is written into admin.html, never the passphrase.
"""
import getpass
import hashlib
import re
import secrets
import sys
from pathlib import Path

ADMIN = Path(__file__).resolve().parent.parent / "admin.html"
ITERATIONS = 600_000


def main():
    first = getpass.getpass("New passphrase (typing stays hidden): ")
    if len(first) < 12:
        sys.exit("Use at least 12 characters. Nothing changed.")
    if getpass.getpass("Type it again: ") != first:
        sys.exit("They don't match. Nothing changed.")

    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", first.encode("utf-8"), salt, ITERATIONS)

    text = ADMIN.read_bytes().decode("utf-8")
    for name, value in (("ADMIN_SALT", salt.hex()), ("ADMIN_HASH", digest.hex())):
        text, found = re.subn(rf'(const {name} = ")[0-9a-f]*(")', rf"\g<1>{value}\g<2>", text)
        if found != 1:
            sys.exit(f"Couldn't find {name} in admin.html. Nothing changed.")
    ADMIN.write_bytes(text.encode("utf-8"))
    print("Passphrase updated in admin.html.")


if __name__ == "__main__":
    main()
