from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db.models import Sum
from .models import Contact, Deal, EmailLog
from .serializers import ContactSerializer, DealSerializer, EmailLogSerializer


class ContactViewSet(viewsets.ModelViewSet):
    queryset         = Contact.objects.all().order_by('-created_at')
    serializer_class = ContactSerializer

    def get_queryset(self):
        qs     = super().get_queryset()
        status = self.request.query_params.get('status')
        search = self.request.query_params.get('search')
        if status:
            qs = qs.filter(status=status)
        if search:
            qs = qs.filter(
                first_name__icontains=search
            ) | qs.filter(
                last_name__icontains=search
            ) | qs.filter(
                company__icontains=search
            ) | qs.filter(
                email__icontains=search
            )
        return qs


class DealViewSet(viewsets.ModelViewSet):
    queryset         = Deal.objects.all().order_by('-created_at')
    serializer_class = DealSerializer

    def get_queryset(self):
        qs    = super().get_queryset()
        stage = self.request.query_params.get('stage')
        if stage:
            qs = qs.filter(stage=stage)
        return qs


class EmailLogViewSet(viewsets.ModelViewSet):
    queryset         = EmailLog.objects.all().order_by('-sent_at')
    serializer_class = EmailLogSerializer

    def get_queryset(self):
        qs         = super().get_queryset()
        contact_id = self.request.query_params.get('contact')
        if contact_id:
            qs = qs.filter(contact_id=contact_id)
        return qs


@api_view(['GET'])
def stats(request):
    total_contacts  = Contact.objects.count()
    leads           = Contact.objects.filter(status='lead').count()
    customers       = Contact.objects.filter(status='customer').count()
    prospects       = Contact.objects.filter(status='prospect').count()

    total_deals     = Deal.objects.count()
    open_deals      = Deal.objects.exclude(stage__in=['closed_won', 'closed_lost']).count()
    won_deals       = Deal.objects.filter(stage='closed_won').count()
    lost_deals      = Deal.objects.filter(stage='closed_lost').count()

    pipeline_value  = Deal.objects.exclude(
                        stage__in=['closed_won', 'closed_lost']
                      ).aggregate(total=Sum('value'))['total'] or 0

    won_value       = Deal.objects.filter(
                        stage='closed_won'
                      ).aggregate(total=Sum('value'))['total'] or 0

    total_emails    = EmailLog.objects.count()
    outbound_emails = EmailLog.objects.filter(direction='outbound').count()
    inbound_emails  = EmailLog.objects.filter(direction='inbound').count()

    return Response({
        'contacts': {
            'total':     total_contacts,
            'leads':     leads,
            'prospects': prospects,
            'customers': customers,
        },
        'deals': {
            'total':          total_deals,
            'open':           open_deals,
            'won':            won_deals,
            'lost':           lost_deals,
            'pipeline_value': float(pipeline_value),
            'won_value':      float(won_value),
        },
        'emails': {
            'total':    total_emails,
            'outbound': outbound_emails,
            'inbound':  inbound_emails,
        },
    })
