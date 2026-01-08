from django.core.exceptions import ValidationError
import re

def validate_mobile(value):
    """
    Validates that the number is exactly 10 digits.
    """
    rule = re.compile(r'^\d{10}$')
    if not rule.search(value):
        raise ValidationError("Mobile number must be exactly 10 digits.")