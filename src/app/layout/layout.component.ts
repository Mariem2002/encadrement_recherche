import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSidenavModule, MatSidenavContainer } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { RouterLink, RouterLinkActive, RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { ViewChild } from '@angular/core';
import { MemberService } from '../services/membre.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    MatSidenavModule,
    MatListModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet
  ],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css']
})
export class LayoutComponent {
  @ViewChild(MatSidenavContainer) sidenavContainer!: MatSidenavContainer;
  isSidebarExpanded = true;
  currentRoute = '';
  user$ = this.authService.user$;
  memberData: any = null;

  constructor(private router: Router, private authService: AuthService, private memberService: MemberService) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.currentRoute = this.capitalize(event.urlAfterRedirects.split('/')[1] || 'Dashboard');
    });
  }
  ngOnInit() {
      this.user$.subscribe(user => {
    if (!user || !user.email) return;

    this.memberService.getMemberByEmail(user.email).subscribe(member => {
      this.memberData = member;});});

  }

  toggleSidebar() {
    this.isSidebarExpanded = !this.isSidebarExpanded;
    setTimeout(() => {
      this.sidenavContainer.updateContentMargins();
    }, 300);
  }

  logout() {
    this.authService.logout();
  }
  
  getUserFullName(): string | null {
    if (this.memberData) {
      return `${this.memberData.prenom} ${this.memberData.nom}`;
    } else {
      return null;
    }
  }
  getUserInitials(displayName: string | null | undefined, email: string | null | undefined): string {
    if (displayName) {
      return displayName.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    return email ? email[0].toUpperCase() : 'U';
  }

  private capitalize(s: string) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
}
