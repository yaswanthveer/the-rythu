import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req) {
  try {
    const body = await req.json();
    const { type, data } = body;

    const adminEmail = process.env.ADMIN_EMAIL || 'kandukuriyaswanthveer@gmail.com';
    
    // Create a transporter
    // Note: User needs to provide EMAIL_USER and EMAIL_PASS in .env.local
    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    let subject = '';
    let text = '';

    if (type === 'order') {
      subject = `New Order: ${data.id}`;
      text = `
        New order received!
        
        Order ID: ${data.id}
        Customer: ${data.name}
        Email: ${data.email}
        Phone: ${data.phone}
        Address: ${data.address}
        Total Amount: ₹${data.total_amount}
        
        Items:
        ${data.items.map(item => `- ${item.name} (${item.qty} x ${item.kg * 3}kg box)`).join('\n')}
      `;
    } else if (type === 'contact') {
      subject = `New Inquiry from ${data.name}`;
      text = `
        New contact form submission!
        
        Name: ${data.name}
        Email: ${data.email}
        Subject: ${data.subject || 'General Inquiry'}
        Message: ${data.message}
      `;
    }

    // Only send if credentials are provided
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      await transporter.sendMail({
        from: `"The Rythu Notifications" <${process.env.EMAIL_USER}>`,
        to: adminEmail,
        subject: subject,
        text: text,
      });
      return NextResponse.json({ success: true, message: 'Notification sent' });
    } else {
      console.warn('Email credentials not found. Notification logged to console.');
      console.log('--- NOTIFICATION ---');
      console.log('To:', adminEmail);
      console.log('Subject:', subject);
      console.log('Content:', text);
      return NextResponse.json({ 
        success: true, 
        message: 'Notification logged (Email credentials missing in .env.local)',
        logged: true 
      });
    }
  } catch (error) {
    console.error('Notification error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
