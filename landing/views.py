from django.shortcuts import render

def green_landing(request):
    return render(request, 'landing/green.html')

def yellow_landing(request):
    return render(request, 'landing/yellow.html')
