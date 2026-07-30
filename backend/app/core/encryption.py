from cryptography.fernet import Fernet, InvalidToken

from app.core.config import settings


class EncryptionService:
    """
    Handles encryption and decryption of passwords.
    """

    def __init__(self):
        self._cipher = Fernet(
            settings.ENCRYPTION_KEY.encode("utf-8")
        )

    def encrypt_password(self, password: str) -> str:
        encrypted = self._cipher.encrypt(
            password.encode("utf-8")
        )
        return encrypted.decode("utf-8")

    def decrypt_password(
        self,
        encrypted_password: str,
    ) -> str:
        try:
            decrypted = self._cipher.decrypt(
                encrypted_password.encode("utf-8")
            )
            return decrypted.decode("utf-8")

        except InvalidToken as ex:
            raise ValueError(
                "Invalid encryption key."
            ) from ex


# Singleton
encryption_service = EncryptionService()


def encrypt_password(password: str) -> str:
    return encryption_service.encrypt_password(
        password
    )


def decrypt_password(
    encrypted_password: str,
) -> str:
    return encryption_service.decrypt_password(
        encrypted_password
    )