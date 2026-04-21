from django.contrib import admin
from django.urls import path, include # Added 'include'
from graphene_file_upload.django import FileUploadGraphQLView 
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings
from django.conf.urls.static import static
from core.views import download_grievances_report, export_users_csv

urlpatterns = [
    path('admin/', admin.site.urls),
    path(
        'graphql/',
        csrf_exempt(FileUploadGraphQLView.as_view(graphiql=True)) 
    ),
    path('api/reports/download/', download_grievances_report, name='download_report'),
    path('api/reports/users/', export_users_csv, name='export_users'),
]

# Debug Toolbar and Media Files configuration
if settings.DEBUG:
    import debug_toolbar
    # Add the __debug__ path required by 'djdt'
    urlpatterns = [
        path('__debug__/', include(debug_toolbar.urls)),
    ] + urlpatterns
    
    # Serve media files during development
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)