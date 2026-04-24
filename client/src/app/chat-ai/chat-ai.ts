import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat-ai',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat-ai.html',
  styleUrls: ['./chat-ai.css']
})
export class AiChatComponent {
  public isOpen = signal(false);
  public userInput = '';
  public chatHistory: { role: string, text: string }[] = [];
  public isLoading = signal(false);

  async sendMessage() {
    if (!this.userInput.trim()) return;

    const userMsg = this.userInput;
    this.chatHistory.push({ role: 'user', text: userMsg });
    this.userInput = '';
    this.isLoading.set(true);

    try {
      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg })
      });

      if (!response.ok) throw new Error('Server error');

      const data = await response.json();
      this.chatHistory.push({ role: 'model', text: data.reply });
    } catch (error) {
      this.chatHistory.push({ role: 'model', text: 'מצטער, יש בעיה בחיבור לשרת.' });
    } finally {
      this.isLoading.set(false);
    }
  }

  toggleChat() {
    this.isOpen.update(v => !v);
  }
}