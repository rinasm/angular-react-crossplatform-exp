import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UserBadgeComponent } from './components/user-badge/user-badge.component';
import { NotificationsComponent } from './components/notifications/notifications.component';

@NgModule({
  declarations: [
    UserBadgeComponent,
    NotificationsComponent
  ],
  imports: [
    CommonModule,
    RouterModule
  ],
  exports: [
    CommonModule,
    RouterModule,
    UserBadgeComponent,
    NotificationsComponent
  ]
})
export class SharedModule { }
