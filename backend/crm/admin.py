from django.contrib import admin
from .models import Contact, Deal, EmailLog


@admin.register(Contact)
class ContactAdmin(admin.ModelAdmin):
    list_display   = ['full_name', 'email', 'company', 'status', 'deal_count', 'created_at']
    list_filter    = ['status']
    search_fields  = ['first_name', 'last_name', 'email', 'company']
    ordering       = ['-created_at']


@admin.register(Deal)
class DealAdmin(admin.ModelAdmin):
    list_display   = ['title', 'contact', 'value', 'stage', 'close_date', 'created_at']
    list_filter    = ['stage']
    search_fields  = ['title']
    ordering       = ['-created_at']


@admin.register(EmailLog)
class EmailLogAdmin(admin.ModelAdmin):
    list_display   = ['subject', 'contact', 'direction', 'sent_at']
    list_filter    = ['direction']
    search_fields  = ['subject', 'body']
    ordering       = ['-sent_at']
