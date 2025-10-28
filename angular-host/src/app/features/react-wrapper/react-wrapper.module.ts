import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { ReactWrapperComponent } from './react-wrapper.component';

const routes: Routes = [
  {
    path: '**',
    component: ReactWrapperComponent
  }
];

@NgModule({
  declarations: [ReactWrapperComponent],
  imports: [
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class ReactWrapperModule { }
