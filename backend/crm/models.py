from django.db import models


class Contact(models.Model):
    STATUS_CHOICES = [
        ('lead',      'Lead'),
        ('prospect',  'Prospect'),
        ('customer',  'Customer'),
        ('inactive',  'Inactive'),
    ]

    first_name = models.CharField(max_length=100)
    last_name  = models.CharField(max_length=100)
    email      = models.EmailField(unique=True)
    phone      = models.CharField(max_length=30, blank=True)
    company    = models.CharField(max_length=150, blank=True)
    position   = models.CharField(max_length=100, blank=True)
    status     = models.CharField(max_length=20, choices=STATUS_CHOICES, default='lead')
    notes      = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"

    @property
    def deal_count(self):
        return self.deals.count()

    @property
    def total_deal_value(self):
        return sum(d.value for d in self.deals.all() if d.value)


class Deal(models.Model):
    STAGE_CHOICES = [
        ('prospecting',   'Prospecting'),
        ('proposal',      'Proposal'),
        ('negotiation',   'Negotiation'),
        ('closed_won',    'Closed Won'),
        ('closed_lost',   'Closed Lost'),
    ]

    title     = models.CharField(max_length=200)
    contact   = models.ForeignKey(
                    Contact, on_delete=models.CASCADE,
                    related_name='deals', null=True, blank=True
                )
    value     = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    stage     = models.CharField(max_length=20, choices=STAGE_CHOICES, default='prospecting')
    notes     = models.TextField(blank=True)
    close_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title


class EmailLog(models.Model):
    DIRECTION_CHOICES = [
        ('outbound', 'Outbound'),
        ('inbound',  'Inbound'),
    ]

    contact   = models.ForeignKey(
                    Contact, on_delete=models.CASCADE,
                    related_name='emails', null=True, blank=True
                )
    direction = models.CharField(max_length=10, choices=DIRECTION_CHOICES, default='outbound')
    subject   = models.CharField(max_length=250)
    body      = models.TextField()
    sent_at   = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-sent_at']

    def __str__(self):
        return f"{self.direction} — {self.subject}"
