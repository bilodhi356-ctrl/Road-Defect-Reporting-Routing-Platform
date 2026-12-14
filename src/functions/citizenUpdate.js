const { sendCitizenUpdate } = require('../services/email');
const { inngest } = require('../inngest');

const onReportSubmitted = inngest.createFunction(
  { id: 'send-citizen-submission-email', triggers: { event: 'report.submitted' } },
  async ({ event }) => {
    const { report } = event.data;
    await sendCitizenUpdate(report, 'submitted');
    return { sent: true };
  }
);

const onReportStatusChanged = inngest.createFunction(
  { id: 'send-citizen-status-update-email', triggers: { event: 'report.status_changed' } },
  async ({ event }) => {
    const { report } = event.data;
    await sendCitizenUpdate(report, 'status_changed');
    return { sent: true };
  }
);

module.exports = { onReportSubmitted, onReportStatusChanged };
