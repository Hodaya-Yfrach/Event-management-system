import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AiChatComponent } from "../chat-ai/chat-ai"; 

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, AiChatComponent], 
  templateUrl: './about.html',
  styleUrls: ['./about.css']
})
export class AboutComponent {
  public router = inject(Router);
}