import { Component, Inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MemberService } from '../../services/membre.service';
import { Member } from '../../models/Membre';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-member-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    ReactiveFormsModule,
    MatSnackBarModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-form">
        <div class="row">
          <mat-form-field appearance="outline">
            <mat-label>CIN</mat-label>
            <input matInput formControlName="cin" placeholder="CIN">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Date de Naissance</mat-label>
            <input matInput formControlName="dateNaissance" type="date">
          </mat-form-field>
        </div>

        <div class="row">
          <mat-form-field appearance="outline">
            <mat-label>Nom</mat-label>
            <input matInput formControlName="nom" placeholder="Nom">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Prénom</mat-label>
            <input matInput formControlName="prenom" placeholder="Prénom">
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Email</mat-label>
          <input matInput formControlName="email" placeholder="Email" type="email">
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width" *ngIf="!data.member">
          <mat-label>Password</mat-label>
          <input matInput formControlName="password" type="password" placeholder="Password">
        </mat-form-field>

        <div class="row">
          <mat-form-field appearance="outline">
            <mat-label>Member Type</mat-label>
            <mat-select formControlName="typeMbr">
              <mat-option value="etudiant">Student (Etudiant)</mat-option>
              <mat-option value="enseignant">Teacher (Enseignant)</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <!-- Student Specific Fields -->
        <div *ngIf="form.get('typeMbr')?.value === 'etudiant'" class="specific-fields">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Diplôme</mat-label>
            <input matInput formControlName="diplome" placeholder="e.g. Master, PhD">
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Sujet de Recherche</mat-label>
            <input matInput formControlName="sujet" placeholder="Sujet de Recherche">
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Date d'inscription</mat-label>
            <input matInput formControlName="dateInscription" type="date">
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Encadrant (Enseignant)</mat-label>
            <mat-select formControlName="encadrant">
              <mat-option *ngFor="let teacher of teachers" [value]="teacher.id">
                {{ teacher.prenom }} {{ teacher.nom }}
              </mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <!-- Teacher Specific Fields -->
        <div *ngIf="form.get('typeMbr')?.value === 'enseignant'" class="specific-fields">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Grade</mat-label>
            <input matInput formControlName="grade" placeholder="e.g. Professeur, MCA">
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Établissement</mat-label>
            <input matInput formControlName="etablissement" placeholder="e.g. University of X">
          </mat-form-field>
        </div>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button *ngIf="data.member" mat-button color="warn" [disabled]="submitting" (click)="onDelete()">Delete</button>
      <button mat-raised-button color="primary" [disabled]="form.invalid || submitting" (click)="onSave()">Save</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-form { display: flex; flex-direction: column; gap: 0.5rem; padding-top: 1rem; }
    .row { display: flex; gap: 1rem; }
    .row mat-form-field { flex: 1; }
    .full-width { width: 100%; }
    .specific-fields { display: flex; flex-direction: column; gap: 0.5rem; padding: 1rem; background: #f8fafc; border-radius: 8px; margin-top: 0.5rem; }
  `]
})
export class MemberFormDialogComponent implements OnInit {
  form: FormGroup;
  teachers: Member[] = [];
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private membreService: MemberService,
    private cdr: ChangeDetectorRef,
    public dialogRef: MatDialogRef<MemberFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private snackBar: MatSnackBar,
    private authService: AuthService
  ) {
    this.form = this.fb.group({
      cin: [data.member?.cin || '', Validators.required],
      dateNaissance: [data.member?.dateNaissance || '', Validators.required],
      nom: [data.member?.nom || '', Validators.required],
      prenom: [data.member?.prenom || '', Validators.required],
      email: [data.member?.email || '', [Validators.required, Validators.email]],
      password: [''],
      typeMbr: [data.member?.typeMbr || 'etudiant', Validators.required],
      diplome: [data.member?.diplome || ''],
      sujet: [data.member?.sujet || ''],
      dateInscription: [data.member?.dateInscription || this.getToday()],
      encadrant: [data.member?.encadrant?.id || null, Validators.required], // store only teacher ID
      grade: [data.member?.grade || ''],
      etablissement: [data.member?.etablissement || '']
    });

    if (!data.member) this.form.get('password')?.setValidators([Validators.required]);
    this.form.get('typeMbr')?.valueChanges.subscribe(type => this.updateValidators(type));
    this.updateValidators(this.form.get('typeMbr')?.value);
  }

  ngOnInit(): void {
    this.membreService.getEnseignants().subscribe({
      next: teachers => { this.teachers = teachers || []; this.cdr.detectChanges(); },
      error: () => { this.teachers = []; this.cdr.detectChanges(); }
    });
  }

  updateValidators(type: string): void {
    const etudiantFields = ['diplome','sujet','dateInscription','encadrant'];
    const enseignantFields = ['grade','etablissement'];

    if (type === 'etudiant') {
      etudiantFields.forEach(f => this.form.get(f)?.setValidators([Validators.required]));
      enseignantFields.forEach(f => { this.form.get(f)?.clearValidators(); this.form.get(f)?.updateValueAndValidity(); });
    } else {
      enseignantFields.forEach(f => this.form.get(f)?.setValidators([Validators.required]));
      etudiantFields.forEach(f => { this.form.get(f)?.clearValidators(); this.form.get(f)?.updateValueAndValidity(); });
    }
    this.form.updateValueAndValidity();
  }

  getToday(): string { return new Date().toISOString().split('T')[0]; }

  onCancel(): void { this.dialogRef.close(); }

  onDelete(): void {
    if (!this.data.member?.id) return;
    if (!confirm('Are you sure you want to delete this member?')) return;
    this.submitting = true;
    this.membreService.deleteMember(this.data.member.id).subscribe({
      next: () => this.dialogRef.close({ deleted: true }),
      error: () => { this.submitting = false; }
    });
  }

  onSave(): void {
    if (!this.form.valid) return;
    this.submitting = true;

    const value = this.form.value;
    const payload: any = {
      cin: value.cin,
      dateNaissance: value.dateNaissance,
      nom: value.nom,
      prenom: value.prenom,
      email: value.email,
      password: value.password || undefined,
      typeMbr: value.typeMbr
    };

    if (value.typeMbr === 'etudiant') {
      payload.diplome = value.diplome;
      payload.sujet = value.sujet;
      payload.dateInscription = value.dateInscription;
      payload.encadrantId = value.encadrant; // teacher ID
    } else {
      payload.grade = value.grade;
      payload.etablissement = value.etablissement;
    }

    if (!this.data.member) {
      // Create
      const obs = value.typeMbr === 'etudiant'
        ? this.membreService.addEtudiant(payload)
        : this.membreService.addEnseignantChercheur(payload);
      obs.subscribe({
        next: member => this.dialogRef.close({ saved: true, member }),
        error: () => { this.submitting = false; }
      });
    } else {
      // Update
      const id = this.data.member.id;
      const obs = value.typeMbr === 'etudiant'
        ? this.membreService.updateEtudiant(id, payload)
        : this.membreService.updateEnseignant(id, payload);
      obs.subscribe({
        next: member => this.dialogRef.close({ saved: true, member }),
        error: () => { this.submitting = false; }
      });
    }
  }
}
