"""
OTP Service for sending SMS using Twilio
"""
from django.conf import settings
from twilio.rest import Client
from .models import PhoneOTP


class OTPService:
    """Service to handle OTP generation and SMS sending"""
    
    @staticmethod
    def send_otp(phone_number):
        """
        Generate and send OTP to phone number
        Returns (otp_object, success, message)
        """
        try:
            # Generate OTP
            otp_code = PhoneOTP.generate_otp()
            
            # Save OTP to database
            otp_obj = PhoneOTP.objects.create(
                phone_number=phone_number,
                otp=otp_code
            )
            
            # For development/testing without Twilio credentials
            if not settings.TWILIO_ACCOUNT_SID or not settings.TWILIO_AUTH_TOKEN:
                print(f"[DEV MODE] OTP for {phone_number}: {otp_code}")
                return otp_obj, True, f"OTP sent (DEV MODE): {otp_code}"
            
            # Send SMS using Twilio
            client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
            message = client.messages.create(
                body=f"Your Research Hub verification code is: {otp_code}. Valid for {settings.OTP_EXPIRY_MINUTES} minutes.",
                from_=settings.TWILIO_PHONE_NUMBER,
                to=str(phone_number)
            )
            
            return otp_obj, True, "OTP sent successfully"
            
        except Exception as e:
            print(f"Error sending OTP: {str(e)}")
            return None, False, f"Failed to send OTP: {str(e)}"
    
    @staticmethod
    def verify_otp(phone_number, otp_code):
        """
        Verify OTP code for phone number
        Returns (success, message)
        """
        try:
            # Get latest OTP for this phone number
            otp_obj = PhoneOTP.objects.filter(
                phone_number=phone_number,
                otp=otp_code,
                is_verified=False
            ).order_by('-created_at').first()
            
            if not otp_obj:
                return False, "Invalid OTP code"
            
            if otp_obj.is_expired():
                return False, "OTP has expired"
            
            # Mark as verified
            otp_obj.is_verified = True
            otp_obj.save()
            
            return True, "OTP verified successfully"
            
        except Exception as e:
            print(f"Error verifying OTP: {str(e)}")
            return False, f"Verification failed: {str(e)}"
