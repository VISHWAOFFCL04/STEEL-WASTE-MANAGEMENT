# Monkey patch to fix Python 3.14 compatibility with Django 4.2 template context copying.
# In Python 3.14, copy(super()) returns a super proxy object, not the copied instance,
# breaking duplicate.dicts = self.dicts[:] with AttributeError: 'super' object has no attribute 'dicts'.

import copy
from django.template.context import BaseContext

def patched_copy(self):
    duplicate = self.__class__.__new__(self.__class__)
    duplicate.__dict__.update(self.__dict__)
    duplicate.dicts = self.dicts[:]
    return duplicate

BaseContext.__copy__ = patched_copy
