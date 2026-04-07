import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  loginForm: FormGroup;
  error: string = '';
  statusMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    // Redirect if already authenticated
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/drugs']);
    }

    this.loginForm = this.fb.group({
      userName: ['', [Validators.required, Validators.minLength(2)]],
      password: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  async onSubmit() {
    if (!this.loginForm.valid) {
      this.error = 'Please fill out all fields correctly.';
      return;
    }

    this.isLoading = true;
    this.error = '';
    this.statusMessage = '';
    const { userName, password } = this.loginForm.value;

    // Step 1: Validate credentials against database
    this.statusMessage = 'Verifying credentials...';

    this.authService.validateCredentials(userName, password).subscribe({
      next: async (response) => {
        console.log('[Login] ✅ Database authentication successful:', response);
        this.statusMessage = 'Connecting to Azure Entra ID...';

        try {
          // Step 2: Authenticate with Entra ID via MSAL popup
          const user = await this.authService.loginWithEntraId();
          this.isLoading = false;
          this.statusMessage = '';
          console.log('[Login] ✅ Full authentication complete. Redirecting to dashboard...');
          this.router.navigate(['/drugs']);
        } catch (entraError: any) {
          this.isLoading = false;
          this.statusMessage = '';
          console.error('[Login] ❌ Entra ID authentication failed:', entraError);

          if (entraError?.errorCode === 'user_cancelled') {
            this.error = 'Authentication was cancelled. Please try again.';
          } else if (entraError?.errorCode === 'popup_window_error') {
            this.error = 'Popup was blocked. Please allow popups for this site.';
          } else {
            this.error = entraError?.errorMessage || 'Entra ID authentication failed. Please try again.';
          }
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.statusMessage = '';
        this.error = err.error?.message || 'Login failed. Please check your credentials.';
      }
    });
  }
}
