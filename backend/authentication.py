"""Auth Functions"""
from ldap3 import Server, Connection, ALL

def authentication(data):
    """Function to check if user creds are correct using ldap"""
    server = Server('ldap://ad.issgovernance.com:389', get_info=ALL)
    user_name_new = f'AD\\{data.username}' # AD user name creation
    
    try:
        # Connecting to ldap server
        conn = Connection(server, user=user_name_new,
                          password=data.password, auto_bind=True)
        response = conn.result
        return response['description']
    except Exception:
        return 'fail'
