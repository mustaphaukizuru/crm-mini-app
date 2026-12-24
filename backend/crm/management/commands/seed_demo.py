from datetime import timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from crm.models import Contact, Deal, EmailLog

# Invented people and companies on reserved .example domains.
CONTACTS = [
    ('Elena', 'Vargas', 'Northwind Clinics', 'Operations Lead', 'customer'),
    ('Tomás', 'Herrera', 'Herrera Logistics', 'Founder', 'customer'),
    ('Grace', 'Mwangi', 'Lakeside Schools', 'Principal', 'prospect'),
    ('Daniel', 'Okoro', 'Brightpath Training', 'Director', 'prospect'),
    ('Sofía', 'Luna', 'Luna Interiors', 'Owner', 'lead'),
    ('Kenji', 'Mori', 'Mori Components', 'Purchasing', 'lead'),
    ('Amelia', 'Stone', 'Stone & Finch', 'Partner', 'lead'),
    ('Yusuf', 'Demir', 'Demir Textiles', 'Sales Manager', 'inactive'),
]
DEALS = [
    (0, 'Patient booking portal', 18500, 'closed_won', -20),
    (1, 'Fleet tracking dashboard', 12400, 'closed_won', -8),
    (2, 'Enrollment system', 22000, 'negotiation', 14),
    (3, 'Course platform', 9800, 'proposal', 21),
    (4, 'Online catalog', 4200, 'prospecting', 40),
    (5, 'Supplier portal', 15300, 'proposal', 30),
    (7, 'Inventory sync', 6700, 'closed_lost', -35),
]
EMAILS = [
    (0, 'outbound', 'Launch checklist', 'The portal is ready for your team to review.'),
    (0, 'inbound', 'Re: Launch checklist', 'Looks good. We can go live on Monday.'),
    (2, 'outbound', 'Enrollment system proposal', 'Attached is the scope we discussed.'),
    (2, 'inbound', 'Re: Enrollment system proposal', 'Could we split this into two phases?'),
    (3, 'outbound', 'Course platform estimate', 'Here is the estimate with both options.'),
]


class Command(BaseCommand):
    help = 'Fill an empty database with invented demo data.'

    @transaction.atomic
    def handle(self, *args, **options):
        if Contact.objects.exists():
            self.stdout.write('Contacts already exist, so nothing was added.')
            return
        people = [
            Contact.objects.create(
                first_name=first, last_name=last, company=company, position=position, status=status,
                email=f'contact{i}@demo.example',
            )
            for i, (first, last, company, position, status) in enumerate(CONTACTS, 1)
        ]
        today = timezone.localdate()
        for i, title, value, stage, days in DEALS:
            Deal.objects.create(contact=people[i], title=title, value=Decimal(value), stage=stage,
                                close_date=today + timedelta(days=days))
        for i, direction, subject, body in EMAILS:
            EmailLog.objects.create(contact=people[i], direction=direction, subject=subject, body=body)
        self.stdout.write(self.style.SUCCESS(f'Added {len(people)} contacts, {len(DEALS)} deals and {len(EMAILS)} emails.'))
