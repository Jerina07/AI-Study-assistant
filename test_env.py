import sys

print("Python Version:")
print(sys.version)

try:
    import fastapi
    print("✅ FastAPI installed")
except:
    print("❌ FastAPI NOT installed")

try:
    import sqlalchemy
    print("✅ SQLAlchemy installed")
except:
    print("❌ SQLAlchemy NOT installed")

try:
    import uvicorn
    print("✅ Uvicorn installed")
except:
    print("❌ Uvicorn NOT installed")

try:
    import pydantic
    print("✅ Pydantic installed")
except:
    print("❌ Pydantic NOT installed")