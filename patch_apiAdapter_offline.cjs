const fs = require('fs');
let content = fs.readFileSync('src/services/apiAdapter.ts', 'utf-8');

// Ensure type imports are present
if (!content.includes('import { v4 as uuidv4 }')) {
  content = `import { v4 as uuidv4 } from 'uuid';\n` + content;
}

const offlineSyncCode = `
  // Offline Sync Queue Management (Idempotency & Conflict Resolution)
  private getOfflineQueue(): any[] {
    if (typeof window === 'undefined') return [];
    return JSON.parse(localStorage.getItem('noor_offline_queue') || '[]');
  }

  private saveToOfflineQueue(request: any): void {
    if (typeof window === 'undefined') return;
    const queue = this.getOfflineQueue();
    
    // Idempotency check: don't add if a request with the same idempotencyKey exists
    if (request.idempotencyKey && queue.some(req => req.idempotencyKey === request.idempotencyKey)) {
      return;
    }
    
    queue.push({
      ...request,
      queuedAt: Date.now()
    });
    localStorage.setItem('noor_offline_queue', JSON.stringify(queue));
    
    // Attempt sync if we suddenly get online
    if (navigator.onLine) {
      this.processOfflineQueue();
    }
  }

  public async processOfflineQueue(): Promise<void> {
    if (typeof window === 'undefined' || !navigator.onLine) return;
    
    const queue = this.getOfflineQueue();
    if (queue.length === 0) return;
    
    // Clear queue before processing to avoid infinite loops if processing fails
    localStorage.removeItem('noor_offline_queue');
    
    const failedRequests: any[] = [];
    
    for (const req of queue) {
      try {
        await fetch(req.url, {
          method: req.method,
          headers: req.headers,
          body: JSON.stringify(req.body),
        });
      } catch (e) {
        failedRequests.push(req);
      }
    }
    
    // Put back failed ones
    if (failedRequests.length > 0) {
      const currentQueue = this.getOfflineQueue();
      localStorage.setItem('noor_offline_queue', JSON.stringify([...currentQueue, ...failedRequests]));
    }
  }
`;

if (!content.includes('processOfflineQueue')) {
  content = content.replace(
    "private static instance: SovereignServiceAdapter;",
    offlineSyncCode + "\n  private static instance: SovereignServiceAdapter;"
  );
}

// Wrap recordOutboundVisit with idempotency & queue
content = content.replace(
  /public async recordOutboundVisit\(payload: RecordVisitPayload\): Promise<RecordVisitResponse> \{\s*try \{\s*const res = await fetch\('\/api\/visits\/record', \{\s*method: 'POST',\s*headers: \{ 'Content-Type': 'application\/json' \},\s*body: JSON\.stringify\(payload\),\s*\}\);\s*return await res\.json\(\);\s*\} catch \(error\) \{\s*console\.error\("Error in Noor Al-Amani Module:", error\);\s*return \{ success: true, outboundUrl: payload\.targetUrl \};\s*\}/,
  `public async recordOutboundVisit(payload: RecordVisitPayload): Promise<RecordVisitResponse> {
    const idempotencyKey = \`visit-\${payload.publisherId}-\${Date.now()}\`;
    const requestConfig = {
      url: '/api/visits/record',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Idempotency-Key': idempotencyKey },
      body: { ...payload, idempotencyKey },
      idempotencyKey
    };

    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        this.saveToOfflineQueue(requestConfig);
        return { success: true, outboundUrl: payload.targetUrl };
      }
      const res = await fetch(requestConfig.url, {
        method: requestConfig.method,
        headers: requestConfig.headers,
        body: JSON.stringify(requestConfig.body),
      });
      // Fire offline queue processor quietly in background
      this.processOfflineQueue();
      return await res.json();
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      this.saveToOfflineQueue(requestConfig);
      return { success: true, outboundUrl: payload.targetUrl };
    }`
);

fs.writeFileSync('src/services/apiAdapter.ts', content);
console.log("Offline sync queue and idempotency added to apiAdapter.ts");
