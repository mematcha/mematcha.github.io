"""AWS Lambda entrypoint. API Gateway and function URLs both use this handler."""

from mangum import Mangum

from .main import app
from .routes.catalog import check_database

_api_handler = Mangum(app)


def handler(event, context):
    # EventBridge invokes the function directly for the scheduled check.
    if event.get("source") == "aws.events":
        return check_database()
    return _api_handler(event, context)
