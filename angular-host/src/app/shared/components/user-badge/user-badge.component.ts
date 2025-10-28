import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { User } from '@mfe/shared';
import { StateService } from '../../../state/state.service';

@Component({
  selector: 'app-user-badge',
  templateUrl: './user-badge.component.html',
  styleUrls: ['./user-badge.component.scss']
})
export class UserBadgeComponent implements OnInit {
  user$: Observable<User | null>;
  isAuthenticated$: Observable<boolean>;

  constructor(private stateService: StateService) {
    this.user$ = this.stateService.getCurrentUser();
    this.isAuthenticated$ = this.stateService.isAuthenticated();
  }

  ngOnInit(): void {}

  login(): void {
    const mockUser: User = {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      role: 'admin',
      avatar: '👤'
    };
    this.stateService.login(mockUser, 'mock-token-123');
    this.stateService.addNotification({
      type: 'success',
      message: 'Logged in successfully from Angular!',
      duration: 3000
    });
  }

  logout(): void {
    this.stateService.logout();
    this.stateService.addNotification({
      type: 'info',
      message: 'Logged out successfully',
      duration: 3000
    });
  }
}
