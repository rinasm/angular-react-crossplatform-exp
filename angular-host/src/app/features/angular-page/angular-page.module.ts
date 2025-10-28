import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AngularPageComponent } from './angular-page.component';

const routes: Routes = [
  { path: '', component: AngularPageComponent }
];

@NgModule({
  declarations: [AngularPageComponent],
  imports: [
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class AngularPageModule { }
