"""
Creates a ServiceNow incident from the Cyber Profile feedback form.

Credentials live in local/snow.conf (not in the shipped default file):

    [service_now]
    instance = https://example.service-now.com
    user = integration.user
    password = secret
    table = incident

Until that file is filled in, the request is appended to lookups/snow_ticket_queue.csv.
"""

import base64
import csv
import json
import os
from datetime import datetime, timezone

import splunk.persistconn.application as persistconn

try:
    from urllib.request import Request, urlopen
    from urllib.error import HTTPError, URLError
except ImportError:
    from urllib2 import Request, urlopen, HTTPError, URLError


APP_NAME = 'so_cyber_profile'


def _app_dir():
    home = os.environ.get('SPLUNK_HOME', '/opt/splunk')
    return os.path.join(home, 'etc', 'apps', APP_NAME)


def _read_conf(path):
    settings = {}
    section = ''
    if not os.path.isfile(path):
        return settings
    with open(path, 'r', encoding='utf-8') as handle:
        for raw in handle:
            line = raw.strip()
            if not line or line.startswith('#'):
                continue
            if line.startswith('[') and line.endswith(']'):
                section = line[1:-1].strip()
                continue
            if section != 'service_now' or '=' not in line:
                continue
            key, value = line.split('=', 1)
            settings[key.strip()] = value.strip()
    return settings


def _snow_settings():
    local = _read_conf(os.path.join(_app_dir(), 'local', 'snow.conf'))
    if local.get('instance') and local.get('user') and local.get('password'):
        return local
    return {}


def _form_value(request, key):
    form = request.get('form') or {}
    if isinstance(form, dict):
        value = form.get(key, '')
        if isinstance(value, list):
            return value[0] if value else ''
        return value or ''
    if isinstance(form, list):
        for item in form:
            if isinstance(item, (list, tuple)) and item and item[0] == key:
                return item[1] if len(item) > 1 else ''
    payload = request.get('payload') or ''
    if isinstance(payload, bytes):
        payload = payload.decode('utf-8', 'replace')
    if isinstance(payload, str) and payload:
        try:
            parsed = json.loads(payload)
        except ValueError:
            parsed = {}
        if isinstance(parsed, dict) and key in parsed:
            return parsed.get(key) or ''
    return ''


def _queue_ticket(name, message, assets):
    folder = os.path.join(_app_dir(), 'lookups')
    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, 'snow_ticket_queue.csv')
    new_file = not os.path.isfile(path)
    with open(path, 'a', encoding='utf-8', newline='') as handle:
        writer = csv.writer(handle)
        if new_file:
            writer.writerow(['time', 'name', 'message', 'assets'])
        writer.writerow([
            datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
            name,
            message,
            assets,
        ])


def _create_incident(settings, name, message, assets):
    instance = settings.get('instance', '').rstrip('/')
    if not instance.startswith('http'):
        instance = 'https://' + instance
    table = settings.get('table') or 'incident'
    url = instance + '/api/now/table/' + table
    short = 'Cyber Profile feedback from ' + (name or 'Splunk user')
    description = message or ''
    if assets:
        description = description + '\n\nChecked assets:\n' + assets
    body = json.dumps({
        'short_description': short[:160],
        'description': description,
        'comments': 'Opened from the so_cyber_profile feedback page.',
    }).encode('utf-8')
    token = base64.b64encode(
        (settings['user'] + ':' + settings['password']).encode('utf-8')
    ).decode('ascii')
    req = Request(url, data=body, method='POST')
    req.add_header('Authorization', 'Basic ' + token)
    req.add_header('Content-Type', 'application/json')
    req.add_header('Accept', 'application/json')
    with urlopen(req, timeout=30) as resp:
        raw = resp.read().decode('utf-8')
    parsed = json.loads(raw) if raw else {}
    result = parsed.get('result') or {}
    number = result.get('number') or result.get('sys_id') or ''
    if not number:
        raise RuntimeError('ServiceNow did not return a ticket number')
    return number


class SnowTicketHandler(persistconn.PersistentServerConnectionApplication):
    def __init__(self, command_line, command_arg):
        super(SnowTicketHandler, self).__init__()

    def handle(self, in_string):
        try:
            request = json.loads(in_string)
        except ValueError:
            request = {}

        name = str(_form_value(request, 'name') or 'Splunk user')
        message = str(_form_value(request, 'message') or '')
        assets = str(_form_value(request, 'assets') or '')
        settings = _snow_settings()

        try:
            if not settings:
                _queue_ticket(name, message, assets)
                payload = {
                    'status': 'queued',
                    'number': '',
                    'message': (
                        'ServiceNow is not configured. Add instance, user, and password '
                        'under [service_now] in etc/apps/so_cyber_profile/local/snow.conf. '
                        'This request was saved to lookups/snow_ticket_queue.csv.'
                    ),
                }
                status = 200
            else:
                number = _create_incident(settings, name, message, assets)
                payload = {
                    'status': 'created',
                    'number': number,
                    'message': 'ServiceNow ticket ' + number + ' was created.',
                }
                status = 200
        except (HTTPError, URLError, RuntimeError, OSError) as err:
            detail = getattr(err, 'reason', None) or getattr(err, 'msg', None) or str(err)
            payload = {
                'status': 'error',
                'number': '',
                'message': 'ServiceNow ticket was not created: ' + str(detail),
            }
            status = 200

        return {
            'payload': payload,
            'status': status,
            'headers': {'Content-Type': 'application/json'},
        }
