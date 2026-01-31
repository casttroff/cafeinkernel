from django.urls import path
from . import views

urlpatterns = [
    path('green/', views.green_landing, name='green_landing'),
    path('yellow/', views.yellow_landing, name='yellow_landing'),
]
