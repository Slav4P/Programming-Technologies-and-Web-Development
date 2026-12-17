import os
from database import initialize
from routes import app

if __name__ == '__main__':
    initialize()
    app.run(host='127.0.0.1', port=int(os.getenv('PORT','5312')))
