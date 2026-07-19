-- AlterTable
ALTER TABLE "vendas" ADD COLUMN     "proposta_aceita_id" INTEGER,
ADD COLUMN     "reserva_id" INTEGER;

-- CreateTable
CREATE TABLE "propostas_comerciais" (
    "id" SERIAL NOT NULL,
    "reserva_id" INTEGER NOT NULL,
    "numero" INTEGER NOT NULL,
    "status" VARCHAR(30) NOT NULL DEFAULT 'rascunho',
    "valor_tabela" DECIMAL(12,2) NOT NULL,
    "desconto" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "valor_total_negociado" DECIMAL(12,2) NOT NULL,
    "entrada_negociada" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "qtd_parcelas" INTEGER NOT NULL DEFAULT 0,
    "valor_parcela" DECIMAL(12,2),
    "primeiro_vencimento" DATE,
    "intervalo_dias" INTEGER NOT NULL DEFAULT 30,
    "forma_pagamento" VARCHAR(30),
    "observacoes" TEXT,
    "motivo_recusa" TEXT,
    "criada_por" VARCHAR(100),
    "criada_em" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizada_em" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "enviada_em" TIMESTAMP(6),
    "aceita_em" TIMESTAMP(6),
    "recusada_em" TIMESTAMP(6),
    "cancelada_em" TIMESTAMP(6),

    CONSTRAINT "propostas_comerciais_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "eventos_comerciais" (
    "id" SERIAL NOT NULL,
    "reserva_id" INTEGER NOT NULL,
    "proposta_id" INTEGER,
    "pagamento_id" INTEGER,
    "documento_id" INTEGER,
    "tipo" VARCHAR(50) NOT NULL,
    "titulo" VARCHAR(150) NOT NULL,
    "descricao" TEXT,
    "usuario" VARCHAR(100),
    "referencia_tipo" VARCHAR(30),
    "referencia_id" INTEGER,
    "dados" JSONB,
    "criado_em" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "eventos_comerciais_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pagamentos_comerciais" (
    "id" SERIAL NOT NULL,
    "reserva_id" INTEGER NOT NULL,
    "proposta_id" INTEGER,
    "tipo" VARCHAR(30) NOT NULL DEFAULT 'entrada',
    "status" VARCHAR(30) NOT NULL DEFAULT 'confirmado',
    "valor" DECIMAL(12,2) NOT NULL,
    "forma_pagamento" VARCHAR(30) NOT NULL,
    "data_pagamento" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "comprovante_url" TEXT,
    "observacao" TEXT,
    "registrado_por" VARCHAR(100),
    "criado_em" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cancelado_em" TIMESTAMP(6),
    "motivo_cancelamento" TEXT,

    CONSTRAINT "pagamentos_comerciais_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_propostas_reserva_status" ON "propostas_comerciais"("reserva_id", "status");

-- CreateIndex
CREATE INDEX "idx_propostas_criada_em" ON "propostas_comerciais"("criada_em" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "uq_propostas_reserva_numero" ON "propostas_comerciais"("reserva_id", "numero");

-- CreateIndex
CREATE INDEX "idx_eventos_comerciais_reserva_data" ON "eventos_comerciais"("reserva_id", "criado_em" DESC);

-- CreateIndex
CREATE INDEX "idx_eventos_comerciais_proposta" ON "eventos_comerciais"("proposta_id");

-- CreateIndex
CREATE INDEX "idx_eventos_comerciais_pagamento" ON "eventos_comerciais"("pagamento_id");

-- CreateIndex
CREATE INDEX "idx_eventos_comerciais_documento" ON "eventos_comerciais"("documento_id");

-- CreateIndex
CREATE INDEX "idx_eventos_comerciais_referencia" ON "eventos_comerciais"("referencia_tipo", "referencia_id");

-- CreateIndex
CREATE INDEX "idx_pagamentos_comerciais_reserva_status" ON "pagamentos_comerciais"("reserva_id", "status");

-- CreateIndex
CREATE INDEX "idx_pagamentos_comerciais_proposta" ON "pagamentos_comerciais"("proposta_id");

-- CreateIndex
CREATE INDEX "idx_pagamentos_comerciais_data" ON "pagamentos_comerciais"("data_pagamento" DESC);

-- CreateIndex
CREATE INDEX "idx_vendas_reserva_id" ON "vendas"("reserva_id");

-- CreateIndex
CREATE INDEX "idx_vendas_proposta_aceita_id" ON "vendas"("proposta_aceita_id");

-- RenameForeignKey
ALTER TABLE "documentos" RENAME CONSTRAINT "fk_documentos_reserva" TO "documentos_reserva_id_fkey";

-- AddForeignKey
ALTER TABLE "vendas" ADD CONSTRAINT "vendas_reserva_id_fkey" FOREIGN KEY ("reserva_id") REFERENCES "reservas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "vendas" ADD CONSTRAINT "vendas_proposta_aceita_id_fkey" FOREIGN KEY ("proposta_aceita_id") REFERENCES "propostas_comerciais"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "propostas_comerciais" ADD CONSTRAINT "propostas_comerciais_reserva_id_fkey" FOREIGN KEY ("reserva_id") REFERENCES "reservas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "eventos_comerciais" ADD CONSTRAINT "eventos_comerciais_reserva_id_fkey" FOREIGN KEY ("reserva_id") REFERENCES "reservas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "eventos_comerciais" ADD CONSTRAINT "eventos_comerciais_proposta_id_fkey" FOREIGN KEY ("proposta_id") REFERENCES "propostas_comerciais"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "eventos_comerciais" ADD CONSTRAINT "eventos_comerciais_pagamento_id_fkey" FOREIGN KEY ("pagamento_id") REFERENCES "pagamentos_comerciais"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "eventos_comerciais" ADD CONSTRAINT "eventos_comerciais_documento_id_fkey" FOREIGN KEY ("documento_id") REFERENCES "documentos"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "pagamentos_comerciais" ADD CONSTRAINT "pagamentos_comerciais_reserva_id_fkey" FOREIGN KEY ("reserva_id") REFERENCES "reservas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "pagamentos_comerciais" ADD CONSTRAINT "pagamentos_comerciais_proposta_id_fkey" FOREIGN KEY ("proposta_id") REFERENCES "propostas_comerciais"("id") ON DELETE SET NULL ON UPDATE NO ACTION;
