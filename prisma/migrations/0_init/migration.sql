-- CreateTable
CREATE TABLE "clientes" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(100),
    "cpf" VARCHAR(14),
    "telefone" VARCHAR(20),
    "empresa_id" INTEGER,
    "empreendimento_id" INTEGER,
    "email" VARCHAR(120),
    "rg" VARCHAR(30),
    "endereco" TEXT,
    "cidade" VARCHAR(100),
    "uf" VARCHAR(2),
    "estado_civil" VARCHAR(50),
    "profissao" VARCHAR(100),
    "observacoes" TEXT,

    CONSTRAINT "clientes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lotes" (
    "id" VARCHAR(20) NOT NULL,
    "quadra" VARCHAR(10),
    "lote" VARCHAR(10),
    "status" VARCHAR(20) DEFAULT 'disponivel',
    "empresa_id" INTEGER,
    "empreendimento_id" INTEGER,
    "area" DECIMAL(10,2),
    "valor" DECIMAL(12,2),
    "frente" DECIMAL(10,2),
    "fundo" DECIMAL(10,2),
    "lado_esquerdo" DECIMAL(10,2),
    "lado_direito" DECIMAL(10,2),

    CONSTRAINT "lotes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vendas" (
    "id" SERIAL NOT NULL,
    "lote_id" VARCHAR(20),
    "cliente_id" INTEGER,
    "valor_total" DECIMAL(12,2),
    "entrada" DECIMAL(12,2),
    "qtd_parcelas" INTEGER,
    "data_venda" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "status" VARCHAR(20) DEFAULT 'ativa',
    "motivo_cancelamento" TEXT,
    "cancelada_em" TIMESTAMP(6),
    "cancelada_por" VARCHAR(100),
    "empresa_id" INTEGER,
    "empreendimento_id" INTEGER,

    CONSTRAINT "vendas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reservas" (
    "id" SERIAL NOT NULL,
    "lote_id" VARCHAR(20) NOT NULL,
    "nome" VARCHAR(100) NOT NULL,
    "cpf" VARCHAR(14),
    "telefone" VARCHAR(20) NOT NULL,
    "email" VARCHAR(120),
    "forma_compra" VARCHAR(30),
    "entrada" DECIMAL(12,2),
    "qtd_parcelas" INTEGER,
    "observacao" TEXT,
    "origem" VARCHAR(30) DEFAULT 'site',
    "corretor" VARCHAR(100),
    "status" VARCHAR(20) DEFAULT 'pendente',
    "data_reserva" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "data_resposta" TIMESTAMP(6),
    "motivo_cancelamento" TEXT,
    "empresa_id" INTEGER,
    "empreendimento_id" INTEGER,
    "valor_tabela" DECIMAL(12,2),
    "desconto" DECIMAL(12,2) DEFAULT 0,
    "valor_total_negociado" DECIMAL(12,2),
    "entrada_negociada" DECIMAL(12,2) DEFAULT 0,
    "valor_parcela" DECIMAL(12,2),
    "primeiro_vencimento" TIMESTAMP(6),
    "intervalo_dias" INTEGER DEFAULT 30,
    "observacoes_negociacao" TEXT,
    "data_proposta" TIMESTAMP(6),

    CONSTRAINT "reservas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(100) NOT NULL,
    "email" VARCHAR(120) NOT NULL,
    "senha" VARCHAR(100) NOT NULL,
    "nivel" VARCHAR(30) DEFAULT 'admin',
    "ativo" BOOLEAN DEFAULT true,
    "criado_em" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "empresa_id" INTEGER,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "empreendimentos" (
    "id" SERIAL NOT NULL,
    "empresa_id" INTEGER NOT NULL,
    "nome" VARCHAR(150) NOT NULL,
    "cidade" VARCHAR(100),
    "uf" VARCHAR(2),
    "descricao" TEXT,
    "ativo" BOOLEAN DEFAULT true,
    "criado_em" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "empreendimentos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "empresas" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(150) NOT NULL,
    "cnpj" VARCHAR(20),
    "telefone" VARCHAR(20),
    "email" VARCHAR(120),
    "cidade" VARCHAR(100),
    "uf" VARCHAR(2),
    "logo_url" TEXT,
    "cor_primaria" VARCHAR(20) DEFAULT '#0F4C81',
    "cor_secundaria" VARCHAR(20) DEFAULT '#FFC107',
    "cor_sucesso" VARCHAR(20) DEFAULT '#16A34A',
    "ativo" BOOLEAN DEFAULT true,
    "criado_em" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "empresas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mapas" (
    "id" SERIAL NOT NULL,
    "empresa_id" INTEGER,
    "empreendimento_id" INTEGER,
    "nome" VARCHAR(150),
    "svg" TEXT NOT NULL,
    "ativo" BOOLEAN DEFAULT true,
    "criado_em" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mapas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "caixa" (
    "id" SERIAL NOT NULL,
    "tipo" VARCHAR(20) NOT NULL,
    "categoria_id" INTEGER,
    "venda_id" INTEGER,
    "recebimento_id" INTEGER,
    "descricao" TEXT,
    "valor" DECIMAL(12,2) NOT NULL,
    "data_movimento" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "origem" VARCHAR(50),
    "criado_em" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "caixa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categorias_financeiras" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(100) NOT NULL,
    "tipo" VARCHAR(20) NOT NULL,
    "ativo" BOOLEAN DEFAULT true,
    "criado_em" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "categorias_financeiras_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parcelas" (
    "id" SERIAL NOT NULL,
    "venda_id" INTEGER NOT NULL,
    "numero" INTEGER NOT NULL,
    "vencimento" DATE NOT NULL,
    "valor" DECIMAL(12,2) NOT NULL,
    "juros" DECIMAL(12,2) DEFAULT 0,
    "multa" DECIMAL(12,2) DEFAULT 0,
    "desconto" DECIMAL(12,2) DEFAULT 0,
    "valor_pago" DECIMAL(12,2) DEFAULT 0,
    "data_pagamento" TIMESTAMP(6),
    "status" VARCHAR(20) DEFAULT 'aberta',
    "observacao" TEXT,
    "criado_em" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "saldo" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "versao_plano" INTEGER NOT NULL DEFAULT 1,
    "renegociacao_id" INTEGER,
    "origem" VARCHAR(20) DEFAULT 'original',

    CONSTRAINT "parcelas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recebimentos" (
    "id" SERIAL NOT NULL,
    "parcela_id" INTEGER,
    "venda_id" INTEGER,
    "data_recebimento" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "valor" DECIMAL(12,2) NOT NULL,
    "forma_pagamento" VARCHAR(30),
    "observacao" TEXT,
    "criado_em" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "tipo_recebimento" VARCHAR(30) DEFAULT 'parcela',

    CONSTRAINT "recebimentos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documentos" (
    "id" SERIAL NOT NULL,
    "venda_id" INTEGER,
    "cliente_id" INTEGER,
    "tipo" VARCHAR(50) NOT NULL,
    "titulo" VARCHAR(150),
    "arquivo_url" TEXT,
    "conteudo" TEXT,
    "status" VARCHAR(30) DEFAULT 'gerado',
    "versao" INTEGER DEFAULT 1,
    "hash" VARCHAR(120),
    "criado_em" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "referencia_tipo" VARCHAR(30),
    "referencia_id" INTEGER,
    "enviado_em" TIMESTAMP(6),
    "assinado_em" TIMESTAMP(6),
    "arquivado_em" TIMESTAMP(6),
    "cancelado_em" TIMESTAMP(6),
    "atualizado_em" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "reserva_id" INTEGER,

    CONSTRAINT "documentos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "renegociacoes" (
    "id" SERIAL NOT NULL,
    "venda_id" INTEGER NOT NULL,
    "saldo_anterior" DECIMAL(12,2) NOT NULL,
    "entrada_renegociacao" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "novo_saldo" DECIMAL(12,2) NOT NULL,
    "nova_qtd_parcelas" INTEGER NOT NULL,
    "primeiro_vencimento" DATE NOT NULL,
    "motivo" TEXT,
    "criado_em" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "renegociacoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "eventos_venda" (
    "id" SERIAL NOT NULL,
    "venda_id" INTEGER NOT NULL,
    "tipo" VARCHAR(50) NOT NULL,
    "titulo" VARCHAR(150) NOT NULL,
    "descricao" TEXT,
    "referencia_tipo" VARCHAR(30),
    "referencia_id" INTEGER,
    "dados" JSONB,
    "criado_em" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "eventos_venda_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE INDEX "idx_parcelas_renegociacao_id" ON "parcelas"("renegociacao_id");

-- CreateIndex
CREATE INDEX "idx_parcelas_venda_versao" ON "parcelas"("venda_id", "versao_plano");

-- CreateIndex
CREATE INDEX "idx_recebimentos_tipo" ON "recebimentos"("tipo_recebimento");

-- CreateIndex
CREATE INDEX "idx_documentos_status" ON "documentos"("status");

-- CreateIndex
CREATE INDEX "idx_documentos_venda_tipo_versao" ON "documentos"("venda_id", "tipo", "versao" DESC);

-- CreateIndex
CREATE INDEX "idx_documentos_reserva_tipo_versao" ON "documentos"("reserva_id", "tipo", "versao" DESC);

-- CreateIndex
CREATE INDEX "idx_renegociacoes_venda_id" ON "renegociacoes"("venda_id");

-- CreateIndex
CREATE INDEX "idx_eventos_venda_criado_em" ON "eventos_venda"("criado_em" DESC);

-- CreateIndex
CREATE INDEX "idx_eventos_venda_referencia" ON "eventos_venda"("referencia_tipo", "referencia_id");

-- CreateIndex
CREATE INDEX "idx_eventos_venda_venda_id" ON "eventos_venda"("venda_id");

-- AddForeignKey
ALTER TABLE "vendas" ADD CONSTRAINT "vendas_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "clientes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "vendas" ADD CONSTRAINT "vendas_lote_id_fkey" FOREIGN KEY ("lote_id") REFERENCES "lotes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "reservas" ADD CONSTRAINT "reservas_lote_id_fkey" FOREIGN KEY ("lote_id") REFERENCES "lotes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "empresas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "empreendimentos" ADD CONSTRAINT "empreendimentos_empresa_id_fkey" FOREIGN KEY ("empresa_id") REFERENCES "empresas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "caixa" ADD CONSTRAINT "caixa_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categorias_financeiras"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "caixa" ADD CONSTRAINT "caixa_recebimento_id_fkey" FOREIGN KEY ("recebimento_id") REFERENCES "recebimentos"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "caixa" ADD CONSTRAINT "caixa_venda_id_fkey" FOREIGN KEY ("venda_id") REFERENCES "vendas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "parcelas" ADD CONSTRAINT "parcelas_renegociacao_id_fkey" FOREIGN KEY ("renegociacao_id") REFERENCES "renegociacoes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "parcelas" ADD CONSTRAINT "parcelas_venda_id_fkey" FOREIGN KEY ("venda_id") REFERENCES "vendas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "recebimentos" ADD CONSTRAINT "recebimentos_parcela_id_fkey" FOREIGN KEY ("parcela_id") REFERENCES "parcelas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "recebimentos" ADD CONSTRAINT "recebimentos_venda_id_fkey" FOREIGN KEY ("venda_id") REFERENCES "vendas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "documentos" ADD CONSTRAINT "documentos_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "clientes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "documentos" ADD CONSTRAINT "documentos_venda_id_fkey" FOREIGN KEY ("venda_id") REFERENCES "vendas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "documentos" ADD CONSTRAINT "fk_documentos_reserva" FOREIGN KEY ("reserva_id") REFERENCES "reservas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "renegociacoes" ADD CONSTRAINT "renegociacoes_venda_id_fkey" FOREIGN KEY ("venda_id") REFERENCES "vendas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "eventos_venda" ADD CONSTRAINT "eventos_venda_venda_id_fkey" FOREIGN KEY ("venda_id") REFERENCES "vendas"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
