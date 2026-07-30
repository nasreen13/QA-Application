import asyncio
import sys
import argparse
from sqlalchemy.future import select
from app.core.database import AsyncSessionLocal
from app.core.security import get_password_hash
from app.models.auth import User, Role
from app.models.audit import AuditLog
from app.models.project import Project, ProjectMember
from app.models.connection import Connection


async def seed_roles(db):
    """
    Seed initial system roles.
    """
    roles_to_seed = [
        {"name": "Admin", "description": "Administrator with full platform control"},
        {"name": "QA Engineer", "description": "QA Engineer with permissions to create connections, define tests, and run QA checks"},
        {"name": "Data Analyst", "description": "Data Analyst with permissions to view data configurations, snapshots, and run reports"},
        {"name": "Viewer", "description": "Read-only view access to dashboards and test results"}
    ]
    
    seeded_roles = {}
    for role_data in roles_to_seed:
        result = await db.execute(select(Role).where(Role.name == role_data["name"]))
        role = result.scalars().first()
        if not role:
            role = Role(name=role_data["name"], description=role_data["description"])
            db.add(role)
            await db.flush()
            print(f"Seeded role: {role_data['name']}")
        else:
            print(f"Role already exists: {role_data['name']}")
        seeded_roles[role_data["name"]] = role
    
    return seeded_roles


async def bootstrap_admin(email, password, full_name):
    """
    Bootstrap the initial Admin user.
    """
    async with AsyncSessionLocal() as db:
        try:
            # 1. Seed the default roles
            roles = await seed_roles(db)
            
            # Seed the default rules
            from app.features.rules.service import RuleService
            rules_seeded = await RuleService.seed_rules(db)
            print(f"Seeded rules: {rules_seeded}")
            
            # 2. Check if user already exists
            result = await db.execute(select(User).where(User.email == email))
            existing_user = result.scalars().first()
            if existing_user:
                print(f"Error: User with email '{email}' already exists.")
                sys.exit(1)
            
            # 3. Hash password and build Admin user
            hashed_pwd = get_password_hash(password)
            admin_user = User(
                email=email,
                hashed_password=hashed_pwd,
                full_name=full_name,
                is_active=True
            )
            admin_user.roles.append(roles["Admin"])
            db.add(admin_user)
            await db.flush()
            
            # 4. Write audit log
            audit = AuditLog(
                action="USER_REGISTER",
                status="SUCCESS",
                user_id=admin_user.id,
                metadata={"email": email, "is_bootstrap": True, "roles": ["Admin"]}
            )
            db.add(audit)
            
            await db.commit()
            print(f"\nSuccessfully bootstrapped Admin user:\nEmail: {email}\nName: {full_name}\n")
        except Exception as e:
            await db.rollback()
            print(f"Error during bootstrapping: {e}")
            sys.exit(1)


def main():
    parser = argparse.ArgumentParser(description="Bootstrap initial Admin user and seed roles.")
    parser.add_argument("--email", type=str, help="Admin user email")
    parser.add_argument("--password", type=str, help="Admin user password")
    parser.add_argument("--name", type=str, help="Admin user full name")
    
    args = parser.parse_args()
    
    email = args.email
    password = args.password
    name = args.name
    
    if not email:
        email = input("Enter Admin Email: ").strip()
    if not password:
        password = input("Enter Admin Password: ").strip()
    if not name:
        name = input("Enter Admin Full Name: ").strip()
        
    if not email or not password or not name:
        print("Error: Email, password, and name are all required.")
        sys.exit(1)
        
    asyncio.run(bootstrap_admin(email, password, name))


if __name__ == "__main__":
    main()
