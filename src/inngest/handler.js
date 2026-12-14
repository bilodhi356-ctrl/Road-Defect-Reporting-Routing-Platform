const { serve } = require('inngest/express');
const { inngest } = require('../inngest');
const { onReportSubmitted, onReportStatusChanged } = require('../functions/citizenUpdate');

module.exports = serve({ client: inngest, functions: [onReportSubmitted, onReportStatusChanged] });
