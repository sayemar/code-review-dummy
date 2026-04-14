"""Decryption"""
import os
import base64
from dotenv import load_dotenv
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.backends import default_backend



def decrypt_data(encrypted_message: str) -> str:
    """Function to decrypt password receied from FE"""
    load_dotenv('.env')
    # Decode the base64 encrypted message
    encrypted_message_bytes = base64.b64decode(encrypted_message)

    # Create a Cipher object using AES (CBC mode)
    cipher = Cipher(algorithms.AES(os.environ.get("SECRET_KEY").encode()),
                    modes.CBC(os.environ.get("IV").encode()), backend=default_backend())

    # Create decryptor
    decryptor = cipher.decryptor()

    # Decrypt the data
    decrypted_message = decryptor.update(
        encrypted_message_bytes) + decryptor.finalize()
    # Get padding length (it's in the last byte)
    padding_length = decrypted_message[-1]
    # Remove the padding
    decrypted_message = decrypted_message[:-padding_length]
    # Decode the decrypted message to string
    return decrypted_message.decode('utf-8')
