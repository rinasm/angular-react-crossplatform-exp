import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthState, User } from '@mfe/shared';
import { StateService } from '../../state/state.service';
import { eventBus } from '@mfe/shared';

@Component({
  selector: 'app-angular-page',
  templateUrl: './angular-page.component.html',
  styleUrls: ['./angular-page.component.scss']
})
export class AngularPageComponent implements OnInit {
  authState$: Observable<AuthState>;
  eventHistory: any[] = [];

  constructor(private stateService: StateService) {
    this.authState$ = this.stateService.getAuthState();
  }

  ngOnInit(): void {
    this.loadEventHistory();
    this.subscribeToAllEvents();
  }

  loadEventHistory(): void {
    this.eventHistory = eventBus.getHistory().slice(-10).reverse();
  }

  subscribeToAllEvents(): void {
    // Subscribe to state updates
    eventBus.subscribe('state:updated', () => {
      this.loadEventHistory();
    });

    // Subscribe to user events
    eventBus.subscribe('user:logged-in', () => {
      this.loadEventHistory();
    });

    eventBus.subscribe('user:logged-out', () => {
      this.loadEventHistory();
    });
  }

  sendCustomEvent(): void {
    eventBus.dispatch('custom:test', {
      message: 'Hello from Angular!',
      timestamp: new Date().toISOString()
    }, 'angular');

    this.stateService.addNotification({
      type: 'info',
      message: 'Custom event sent from Angular',
      duration: 3000
    });

    this.loadEventHistory();
  }

  updateUser(): void {
    const mockUser: User = {
      id: '1',
      name: 'Jane Smith (Updated from Angular)',
      email: 'jane@example.com',
      role: 'user',
      avatar: '👩'
    };

    this.stateService.updateUser(mockUser);
    this.stateService.addNotification({
      type: 'success',
      message: 'User updated from Angular!',
      duration: 3000
    });
  }

  clearHistory(): void {
    eventBus.clearHistory();
    this.eventHistory = [];
  }
}
