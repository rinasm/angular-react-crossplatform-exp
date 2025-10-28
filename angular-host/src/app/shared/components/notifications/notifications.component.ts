import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Notification } from '@mfe/shared';
import { StateService } from '../../../state/state.service';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss']
})
export class NotificationsComponent implements OnInit {
  notifications$: Observable<Notification[]>;

  constructor(private stateService: StateService) {
    this.notifications$ = this.stateService.getNotifications();
  }

  ngOnInit(): void {}

  remove(id: string): void {
    this.stateService.removeNotification(id);
  }
}
