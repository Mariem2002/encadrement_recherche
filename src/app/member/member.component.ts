import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatIconModule } from "@angular/material/icon";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatMenuModule } from '@angular/material/menu';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MemberService } from '../services/membre.service';
import { Member } from '../models/Membre';
import { MemberFormDialogComponent } from '../shared/dialogs/member-form-dialog.component';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';
import { RouterModule } from '@angular/router';
import { map, Observable } from 'rxjs';

@Component({
  selector: 'app-member',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatSortModule,
    MatMenuModule,
    MatCardModule,
    MatDialogModule,
    MatSnackBarModule,
    RouterModule
  ],
  templateUrl: './member.component.html',
  styleUrls: ['./member.component.css'],
  animations: [
    trigger('listAnimation', [
      transition('* <=> *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(20px)' }),
          stagger('100ms', animate('400ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })))
        ], { optional: true })
      ])
    ])
  ]
})
export class MemberComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = [
    'id', 'cin', 'nom', 'prenom', 'grade', 'diplome', 'sujet', 'encadrant', 'type', 'cv', 'email', 'etablissement', 'actions'
  ];
  dataSource = new MatTableDataSource<Member>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  // Stats
  totalMembers: number = 0;
  recentMember: string = '-';
  encadrantMap: Map<number, string> = new Map<number, string>();

  constructor(
    private membreService: MemberService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}
  
  ngOnInit(): void {
    this.membreService.getEnseignants().subscribe(teachers => {
    teachers.forEach(t => this.encadrantMap.set(t.id, `${t.nom} ${t.prenom}`));
  });
    this.fetchMembers();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  fetchMembers(): void {
  this.membreService.getMembers().subscribe({
    next: (data: Member[] | any) => {
      const arr = Array.isArray(data) ? data : [];

      this.dataSource.data = arr;

      // 🔥 FORCE refresh
      this.dataSource._updateChangeSubscription();

      this.calculateStats(arr);
    },
    error: (err) => {
      this.dataSource.data = [];
      this.snackBar.open(
        'Error fetching members.',
        'Close',
        { duration: 5000 }
      );
    }
  });
}

    private openDialog(type: 'etudiant' | 'enseignant') {
    const dialogRef = this.dialog.open(MemberFormDialogComponent, {
      width: '800px',
      data: {
        title: type === 'etudiant' ? 'Add Student' : 'Add Supervisor',
        member: null,
        defaultType: type
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log(result);
        if(result.typeMbr === 'etudiant'){
          this.membreService.addEtudiant(result).subscribe(() => {
          
        }); 
        }
        else if(result.typeMbr === 'enseignant'){
          this.membreService.addEnseignantChercheur(result).subscribe(() => {
         
        });  
      } 
    }
     if(result?.saved || result?.deleted) {
      this.fetchMembers();}
    });
   
  }

  
  addStudent() {
    this.openDialog('etudiant');
  }

  addSupervisor() {
    this.openDialog('enseignant');
  }

  calculateStats(data: Member[] | null | undefined): void {
    if (!Array.isArray(data)) {
      this.totalMembers = 0;
      this.recentMember = '-';
      return;
    }

    this.totalMembers = data.length;
    if (data.length > 0) {
      this.recentMember = `${data[data.length - 1].prenom} ${data[data.length - 1].nom}`;
    } else {
      this.recentMember = '-';
    }
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

onEdit(member: Member): void {
  const dialogRef = this.dialog.open(MemberFormDialogComponent, {
    width: '800px',
    data: { title: 'Edit Member', member }
  });

  dialogRef.afterClosed().subscribe(result => {
    if (!result) return;

    if (result.typeMbr === 'etudiant') {
      this.membreService
        .updateEtudiant(String(member.id), result)
        .subscribe(() => this.fetchMembers());
    } else if (result.typeMbr === 'enseignant') {
      this.membreService
        .updateEnseignant(String(member.id), result)
        .subscribe(() => this.fetchMembers());
    }
  });
}

  onDelete(id: number): void {
    if (confirm('Are you sure you want to delete this member?')) {
      this.membreService.deleteMember(id).subscribe(() => {
        this.fetchMembers();
      });
    }
  }


}
