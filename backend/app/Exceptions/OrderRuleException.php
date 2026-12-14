<?php

namespace App\Exceptions;

use RuntimeException;

/** Нарушение правил изменения заявки. */
class OrderRuleException extends RuntimeException
{
    public function __construct(public readonly string $rule, string $message)
    {
        parent::__construct($message);
    }
}
