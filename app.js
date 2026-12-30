// Compatibility for pages opened before the payment update.
const paymentBuild=document.createElement('script');
paymentBuild.src='app-payment-v2.js';
document.body.appendChild(paymentBuild);
