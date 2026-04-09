from rest_framework import serializers
from .models import Contact, Deal, EmailLog


class EmailLogSerializer(serializers.ModelSerializer):
    contact_name = serializers.CharField(source='contact.full_name', read_only=True)

    class Meta:
        model  = EmailLog
        fields = [
            'id', 'contact', 'contact_name',
            'direction', 'subject', 'body', 'sent_at',
        ]


class DealSerializer(serializers.ModelSerializer):
    contact_name = serializers.CharField(source='contact.full_name', read_only=True)

    class Meta:
        model  = Deal
        fields = [
            'id', 'title', 'contact', 'contact_name',
            'value', 'stage', 'notes', 'close_date',
            'created_at', 'updated_at',
        ]


class ContactSerializer(serializers.ModelSerializer):
    full_name        = serializers.ReadOnlyField()
    deal_count       = serializers.ReadOnlyField()
    total_deal_value = serializers.ReadOnlyField()

    class Meta:
        model  = Contact
        fields = [
            'id', 'first_name', 'last_name', 'full_name',
            'email', 'phone', 'company', 'position',
            'status', 'notes',
            'deal_count', 'total_deal_value',
            'created_at', 'updated_at',
        ]
