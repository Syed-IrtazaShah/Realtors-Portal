import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSliderModule } from '@angular/material/slider';
import { CurrencyPipe } from '../../../shared/pipes/currency.pipe';

@Component({
  selector: 'app-mortgage-calculator',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSliderModule,
    CurrencyPipe
  ],
  templateUrl: './mortgage-calculator.component.html',
  styleUrl: './mortgage-calculator.component.css'
})
export class MortgageCalculatorComponent {
  calculatorForm: FormGroup;
  monthlyPayment = 0;
  totalPayment = 0;
  totalInterest = 0;

  constructor(private fb: FormBuilder) {
    this.calculatorForm = this.fb.group({
      propertyPrice: [300000, [Validators.required, Validators.min(0)]],
      downPaymentPercent: [20, [Validators.required, Validators.min(0), Validators.max(100)]],
      interestRate: [4.5, [Validators.required, Validators.min(0), Validators.max(100)]],
      loanTerm: [30, [Validators.required, Validators.min(1)]]
    });

    this.calculatorForm.valueChanges.subscribe(() => {
      this.calculate();
    });

    this.calculate();
  }

  calculate(): void {
    if (this.calculatorForm.valid) {
      const price = Number(this.calculatorForm.value.propertyPrice) || 0;
      const downPct = Number(this.calculatorForm.value.downPaymentPercent) || 0;
      const principal = price * (1 - downPct / 100);
      const annualRate = (Number(this.calculatorForm.value.interestRate) || 0) / 100;
      const years = Number(this.calculatorForm.value.loanTerm) || 30;
      const monthlyRate = annualRate / 12;
      const numberOfPayments = years * 12;

      if (monthlyRate > 0 && numberOfPayments > 0) {
        this.monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
          (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
      } else {
        this.monthlyPayment = principal / numberOfPayments;
      }

      this.totalPayment = this.monthlyPayment * numberOfPayments;
      this.totalInterest = this.totalPayment - principal;
    }
  }

}
