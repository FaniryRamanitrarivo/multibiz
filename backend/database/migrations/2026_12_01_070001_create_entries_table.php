<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('entries', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('project_id')->constrained()->restrictOnDelete();
            $table->foreignUuid('batch_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('type');
            $table->unsignedInteger('quantity')->nullable();
            $table->integer('headcount_delta')->nullable();
            $table->string('headcount_reason')->nullable();
            $table->date('occurred_at');
            $table->timestamp('recorded_at');
            $table->text('note')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['project_id', 'type', 'occurred_at']);
            $table->index(['batch_id', 'occurred_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('entries');
    }
};
