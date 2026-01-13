import { Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../services/auth.service';
import { MemberService } from '../services/membre.service';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule, MatDividerModule]
})
export class ProfileComponent implements OnInit {
  user$ = this.authService.user$;
  memberData: any = null;
  totalPubs = 0;
  totalEvents = 0;
  recentActivity: any[] = [];

  constructor(
    private authService: AuthService,
    private memberService: MemberService,
  ) {}

  ngOnInit() {
    this.user$.subscribe(user => {
      if (!user || !user.email) return;

      this.memberService.getMemberByEmail(user.email).subscribe(member => {
        this.memberData = member;

        if (member) {
          const activity: any[] = [];
          let pubsLoaded = false;
          let eventsLoaded = false;

          // 📘 Publications
          this.memberService.getPublicationsByMemberId(member.id).subscribe(pubs => {
            this.totalPubs = pubs.length;

            pubs
              .sort((a, b) => new Date(b.dateApparition).getTime() - new Date(a.dateApparition).getTime())
              .slice(0, 3)
              .forEach(p => {
                activity.push({
                  type: 'publication',
                  text: `Published a new paper: "${p.titre}"`,
                  date: new Date(p.dateApparition),
                  time: this.getTimeAgo(new Date(p.dateApparition))
                });
              });

            pubsLoaded = true;
            if (pubsLoaded && eventsLoaded) this.updateRecentActivity(activity);
          });

          // 📅 Events
          this.memberService.getEvenementsByMemberId(member.id).subscribe(events => {
            this.totalEvents = events.length;

            events
              .sort((a, b) => new Date(b.dateEvenement).getTime() - new Date(a.dateEvenement).getTime())
              .slice(0, 3)
              .forEach(e => {
                activity.push({
                  type: 'event',
                  text: `Registered for event: "${e.titre}"`,
                  date: new Date(e.dateEvenement),
                  time: this.getTimeAgo(new Date(e.dateEvenement))
                });
              });
              activity.push({
                type: 'join',
                text: 'Joined the ScholarSync research team',
                date: new Date(member.dateInscription),
                time: this.getTimeAgo(new Date(member.dateInscription))
              });

            eventsLoaded = true;
            if (pubsLoaded && eventsLoaded) this.updateRecentActivity(activity);
          });

        } else {
          // 🔹 Firebase-only user
          const creationDate = user.metadata?.creationTime
            ? new Date(user.metadata.creationTime)
            : new Date();

          this.totalPubs = 0;
          this.totalEvents = 0;

          this.recentActivity = [
            {
              type: 'join',
              text: 'Joined the ScholarSync research team',
              date: creationDate,
              time: this.getTimeAgo(creationDate)
            }
          ];
        }
      });
    });
  }

  private updateRecentActivity(activity: any[]) {
    this.recentActivity = activity
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 5);
  }

  getUserInitials(): string {
    if (!this.memberData) return '';
    return (this.memberData.nom?.[0] || '') + (this.memberData.prenom?.[0] || '');
  }

  getUserFullName(): string {
    if (!this.memberData) return 'User';
    return `${this.memberData.nom || ''} ${this.memberData.prenom || ''}`;
  }

  private getTimeAgo(date: Date): string {
    const diff = Math.floor((new Date().getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Today';
    if (diff === 1) return '1 day ago';
    return `${diff} days ago`;
  }

  getDynamicBio(): string {
  if (!this.memberData) return 'Passionate researcher specializing in modern web architectures.';

  const parts: string[] = [];

  // Type et sujet
  if (this.memberData.typeMbr && this.memberData.sujet) {
    parts.push(`${this.memberData.typeMbr === 'etd' ? 'Student' : 'Researcher'} working on "${this.memberData.sujet}"`);
  } else if (this.memberData.sujet) {
    parts.push(`Working on "${this.memberData.sujet}"`);
  }

  // Diplôme
  if (this.memberData.diplome) {
    parts.push(`with a background in ${this.memberData.diplome}`);
  }

  // Publications
  if (this.totalPubs > 0) {
    parts.push(`and has published ${this.totalPubs} paper${this.totalPubs > 1 ? 's' : ''}`);
  }

  // Events
  if (this.totalEvents > 0) {
    parts.push(`and participated in ${this.totalEvents} event${this.totalEvents > 1 ? 's' : ''}`);
  }

  // Encadrant
  if (this.memberData.encadrant) {
    parts.push(`under the supervision of ${this.memberData.encadrant.prenom} ${this.memberData.encadrant.nom}`);
  }

  // Combine all parts
  return parts.join(', ') + '.';
}

}
