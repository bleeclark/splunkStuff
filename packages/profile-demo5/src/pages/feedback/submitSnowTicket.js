import { getSplunkRestBase } from '../profile/data/profileSearchClient';

function ticketFromResponse(json) {
    const body = json?.payload && typeof json.payload === 'object' ? json.payload : json;
    const status = body?.status || (body?.number ? 'created' : '');
    return {
        status: status || 'error',
        number: body?.number || '',
        message: body?.message || 'ServiceNow did not return a ticket.',
    };
}

/** Posts feedback to the app's snowticket endpoint, which opens a ServiceNow incident. */
export async function submitSnowTicket({ name, message, assets }) {
    const base = getSplunkRestBase();
    if (!base) {
        throw new Error('Splunk REST base URL unavailable');
    }

    const body = new URLSearchParams();
    body.set('name', name || '');
    body.set('message', message || '');
    body.set('assets', JSON.stringify(Array.isArray(assets) ? assets : []));

    const res = await fetch(`${base}/services/snowticket?output_mode=json`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
    });

    let json = {};
    try {
        json = await res.json();
    } catch (e) {
        json = {};
    }

    if (!res.ok) {
        const detail =
            json.messages?.[0]?.text ||
            json.message ||
            json.error ||
            res.statusText;
        throw new Error(detail || 'ServiceNow ticket request failed');
    }

    const ticket = ticketFromResponse(json);
    if (ticket.status === 'error') {
        throw new Error(ticket.message);
    }
    return ticket;
}
