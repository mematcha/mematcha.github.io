"""AWS Lambda entrypoint. API Gateway and function URLs both use this handler."""

from mangum import Mangum

from .main import app

handler = Mangum(app)
