export async function sendEmail(to: string, subject: string, html: string) {
    console.log('--------------------------------------------------');
    console.log(`Sending email to: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log('Content:');
    console.log(html);
    console.log('--------------------------------------------------');
    return true;
}
