import atexit
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
apps: list[subprocess.Popen] = []

docker_bin = Path(r"C:\Program Files\Docker\Docker\resources\bin")
if docker_bin.exists():
    os.environ["PATH"] = f"{docker_bin};{os.environ['PATH']}"


def fail() -> None:
    print("Error al iniciar.")
    sys.exit(1)


def run(cmd: str, cwd: Path = ROOT) -> None:
    if subprocess.run(cmd, cwd=cwd, shell=True).returncode:
        fail()


def stop() -> None:
    for app in apps:
        subprocess.run(
            f"taskkill /T /F /PID {app.pid}",
            shell=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    subprocess.run("docker compose down", cwd=ROOT, shell=True)


def ensure_backend_env() -> None:
    example = ROOT / "backend" / ".env.example"
    env_file = ROOT / "backend" / ".env"

    if env_file.exists():
        return

    if not example.exists():
        print("No se encontro backend/.env.example")
        fail()

    shutil.copyfile(example, env_file)
    print("Creado backend/.env desde .env.example")


if not shutil.which("docker"):
    fail()

atexit.register(stop)
ensure_backend_env()
run("docker compose up -d")

for _ in range(30):
    status = subprocess.run(
        'docker inspect -f "{{.State.Health.Status}}" todo_postgres',
        shell=True,
        capture_output=True,
        text=True,
    ).stdout.strip()
    if status == "healthy":
        break
    time.sleep(2)
else:
    fail()

run("npm run db:generate", ROOT / "backend")
run("npm run db:migrate", ROOT / "backend")
run("npm run db:seed", ROOT / "backend")
apps.extend(
    [
        subprocess.Popen("npm run dev", cwd=ROOT / d, shell=True)
        for d in ("backend", "frontend")
    ]
)

try:
    while True:
        time.sleep(3600)
except KeyboardInterrupt:
    pass
