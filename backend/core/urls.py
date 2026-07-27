import os
from django.contrib import admin
from django.urls import path, include, re_path
from django.views.static import serve
from django.http import HttpResponse
from django.conf import settings

# Helper view to serve React's index.html
def serve_react(request, path=''):
    dist_dir = os.path.join(settings.BASE_DIR, '../frontend/dist')
    index_path = os.path.join(dist_dir, 'index.html')
    if os.path.exists(index_path):
        with open(index_path, 'r', encoding='utf-8') as f:
            return HttpResponse(f.read())
    else:
        return HttpResponse("Frontend build not found. Please run 'npm run build' in the frontend folder.", status=404)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
    
    # Serve Vite compiled assets
    re_path(r'^assets/(?P<path>.*)$', serve, {
        'document_root': os.path.join(settings.BASE_DIR, '../frontend/dist/assets'),
    }),
    
    # Serve static root files (favicon, icons)
    re_path(r'^(?P<path>(favicon\.svg|icons\.svg))$', serve, {
        'document_root': os.path.join(settings.BASE_DIR, '../frontend/dist'),
    }),
    
    # Fallback to React index.html for all other paths (SPA Routing), excluding django static/api/admin
    re_path(r'^(?!static/|api/|admin/|admin$|api$|static$)(?P<path>.*)$', serve_react),
]

