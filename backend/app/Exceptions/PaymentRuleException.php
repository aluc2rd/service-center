<?php

namespace App\Exceptions;

use RuntimeException;

/** Нарушение бизнес-правил оплаты. */
class PaymentRuleException extends RuntimeException
{
    public function __construct(public readonly string $rule, string $message)
    {
        parent::__construct($message);
    }
}
