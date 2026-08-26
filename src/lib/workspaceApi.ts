import { GoogleDriveFile, GoogleCalendarEvent, GmailMessage } from '../types';

export class GoogleWorkspaceService {
  private static getHeaders(accessToken: string) {
    return {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    };
  }

  // --- Google Drive ---
  static async listDriveFiles(accessToken: string, query?: string): Promise<GoogleDriveFile[]> {
    try {
      let q = "trashed = false";
      if (query) {
        q += ` and name contains '${query.replace(/'/g, "\\'")}'`;
      }
      const url = `https://www.googleapis.com/drive/v3/files?pageSize=25&fields=files(id,name,mimeType,modifiedTime,webViewLink,iconLink,size)&q=${encodeURIComponent(
        q
      )}&orderBy=modifiedTime desc`;

      const res = await fetch(url, { headers: this.getHeaders(accessToken) });
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Drive error ${res.status}: ${errorText}`);
      }
      const data = await res.json();
      return data.files || [];
    } catch (err) {
      console.error('Error fetching Drive files:', err);
      throw err;
    }
  }

  static async createDriveFile(
    accessToken: string,
    name: string,
    mimeType: string,
    contentString?: string
  ): Promise<{ id: string; webViewLink?: string }> {
    try {
      if (contentString) {
        // Multipart upload
        const boundary = '-------314159265358979323846';
        const delimiter = `\r\n--${boundary}\r\n`;
        const closeDelimiter = `\r\n--${boundary}--`;

        const metadata = {
          name,
          mimeType,
        };

        const multipartRequestBody =
          delimiter +
          'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
          JSON.stringify(metadata) +
          delimiter +
          'Content-Type: text/plain; charset=UTF-8\r\n\r\n' +
          contentString +
          closeDelimiter;

        const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': `multipart/related; boundary=${boundary}`,
          },
          body: multipartRequestBody,
        });

        if (!res.ok) {
          throw new Error(`Upload error ${res.status}: ${await res.text()}`);
        }
        return await res.json();
      } else {
        const res = await fetch('https://www.googleapis.com/drive/v3/files?fields=id,name,webViewLink', {
          method: 'POST',
          headers: this.getHeaders(accessToken),
          body: JSON.stringify({ name, mimeType }),
        });
        if (!res.ok) {
          throw new Error(`Create file error ${res.status}: ${await res.text()}`);
        }
        return await res.json();
      }
    } catch (err) {
      console.error('Drive file creation failed:', err);
      throw err;
    }
  }

  // --- Google Docs ---
  static async createGoogleDoc(accessToken: string, title: string, content: string) {
    try {
      // 1. Create blank doc
      const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
        method: 'POST',
        headers: this.getHeaders(accessToken),
        body: JSON.stringify({ title }),
      });
      if (!createRes.ok) {
        throw new Error(`Doc creation error: ${await createRes.text()}`);
      }
      const doc = await createRes.json();
      const documentId = doc.documentId;

      // 2. Insert content
      if (content && content.trim()) {
        const updateRes = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
          method: 'POST',
          headers: this.getHeaders(accessToken),
          body: JSON.stringify({
            requests: [
              {
                insertText: {
                  location: { index: 1 },
                  text: content,
                },
              },
            ],
          }),
        });
        if (!updateRes.ok) {
          console.warn('Could not insert initial text into doc:', await updateRes.text());
        }
      }

      return {
        documentId,
        title: doc.title,
        url: `https://docs.google.com/document/d/${documentId}/edit`,
      };
    } catch (err) {
      console.error('Failed to create Google Doc:', err);
      throw err;
    }
  }

  // --- Google Sheets ---
  static async createGoogleSheet(accessToken: string, title: string, rows: Array<Array<string | number>>) {
    try {
      const res = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
        method: 'POST',
        headers: this.getHeaders(accessToken),
        body: JSON.stringify({
          properties: { title },
          sheets: [
            {
              properties: { title: 'Sheet1' },
              data: [
                {
                  startRow: 0,
                  startColumn: 0,
                  rowData: rows.map(row => ({
                    values: row.map(cell => ({
                      userEnteredValue: typeof cell === 'number' ? { numberValue: cell } : { stringValue: String(cell) },
                    })),
                  })),
                },
              ],
            },
          ],
        }),
      });

      if (!res.ok) {
        throw new Error(`Sheet creation error: ${await res.text()}`);
      }
      const sheet = await res.json();
      return {
        spreadsheetId: sheet.spreadsheetId,
        url: sheet.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${sheet.spreadsheetId}/edit`,
      };
    } catch (err) {
      console.error('Failed to create Google Sheet:', err);
      throw err;
    }
  }

  // --- Google Slides ---
  static async createGoogleSlideDeck(accessToken: string, title: string, slides: Array<{ title: string; bullets: string[] }>) {
    try {
      const res = await fetch('https://slides.googleapis.com/v1/presentations', {
        method: 'POST',
        headers: this.getHeaders(accessToken),
        body: JSON.stringify({ title }),
      });
      if (!res.ok) {
        throw new Error(`Slide deck creation error: ${await res.text()}`);
      }
      const deck = await res.json();
      const presentationId = deck.presentationId;

      return {
        presentationId,
        url: `https://docs.google.com/presentation/d/${presentationId}/edit`,
      };
    } catch (err) {
      console.error('Failed to create Slides presentation:', err);
      throw err;
    }
  }

  // --- Google Calendar ---
  static async listCalendarEvents(accessToken: string): Promise<GoogleCalendarEvent[]> {
    try {
      const now = new Date().toISOString();
      const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(
        now
      )}&maxResults=15&singleEvents=true&orderBy=startTime`;
      const res = await fetch(url, { headers: this.getHeaders(accessToken) });
      if (!res.ok) {
        throw new Error(`Calendar fetch error: ${await res.text()}`);
      }
      const data = await res.json();
      return data.items || [];
    } catch (err) {
      console.error('Error fetching calendar events:', err);
      throw err;
    }
  }

  static async createCalendarEvent(
    accessToken: string,
    event: {
      summary: string;
      description?: string;
      startTime: string; // ISO format
      endTime: string; // ISO format
    }
  ): Promise<GoogleCalendarEvent> {
    try {
      const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: this.getHeaders(accessToken),
        body: JSON.stringify({
          summary: event.summary,
          description: event.description,
          start: { dateTime: event.startTime },
          end: { dateTime: event.endTime },
        }),
      });
      if (!res.ok) {
        throw new Error(`Calendar event creation failed: ${await res.text()}`);
      }
      return await res.json();
    } catch (err) {
      console.error('Failed to create calendar event:', err);
      throw err;
    }
  }

  // --- Gmail ---
  static async listRecentEmails(accessToken: string): Promise<GmailMessage[]> {
    try {
      const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=10&q=category:primary', {
        headers: this.getHeaders(accessToken),
      });
      if (!res.ok) {
        throw new Error(`Gmail list error: ${await res.text()}`);
      }
      const data = await res.json();
      const messagesList = data.messages || [];

      // Fetch headers for each message in parallel
      const detailedMessages = await Promise.all(
        messagesList.slice(0, 8).map(async (item: { id: string; threadId: string }) => {
          try {
            const msgRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${item.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`, {
              headers: this.getHeaders(accessToken),
            });
            if (!msgRes.ok) return null;
            const msgData = await msgRes.json();
            const headers = msgData.payload?.headers || [];
            const subjectHeader = headers.find((h: any) => h.name.toLowerCase() === 'subject');
            const fromHeader = headers.find((h: any) => h.name.toLowerCase() === 'from');
            const dateHeader = headers.find((h: any) => h.name.toLowerCase() === 'date');

            return {
              id: item.id,
              threadId: item.threadId,
              snippet: msgData.snippet || '',
              subject: subjectHeader?.value || '(No subject)',
              from: fromHeader?.value || 'Unknown Sender',
              date: dateHeader?.value || new Date().toLocaleDateString(),
              unread: (msgData.labelIds || []).includes('UNREAD'),
            } as GmailMessage;
          } catch {
            return null;
          }
        })
      );

      return detailedMessages.filter((m): m is GmailMessage => m !== null);
    } catch (err) {
      console.error('Error fetching Gmail:', err);
      throw err;
    }
  }

  static async sendEmail(
    accessToken: string,
    to: string,
    subject: string,
    body: string
  ): Promise<{ id: string }> {
    try {
      const utf8Subject = `=?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`;
      const messageParts = [
        `To: ${to}`,
        'Content-Type: text/plain; charset=utf-8',
        'MIME-Version: 1.0',
        `Subject: ${utf8Subject}`,
        '',
        body,
      ];
      const rawMessage = messageParts.join('\r\n');
      const encodedMessage = btoa(unescape(encodeURIComponent(rawMessage)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: this.getHeaders(accessToken),
        body: JSON.stringify({ raw: encodedMessage }),
      });

      if (!res.ok) {
        throw new Error(`Gmail send error: ${await res.text()}`);
      }
      return await res.json();
    } catch (err) {
      console.error('Failed to send email:', err);
      throw err;
    }
  }
}
